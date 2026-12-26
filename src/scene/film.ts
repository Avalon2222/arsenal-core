import { compile, linked, loadPicture, matrices, nextFrame, upload } from "./gl";
import type { Mat4, Program } from "./gl";

/** One door leaf. Positions are fractions of the door opening's width, 0 = left. */
export type Leaf = { from: number; to: number; hinge: number };

export type FilmSource = {
  color: string;
  ink: string;
  depth: string;
  /** Width divided by height of the picture. */
  aspect: number;
  /** How strongly the depth map turns into distance. */
  relief: number;
  /** Depth difference that still counts as part of the flat facade. */
  dead?: number;
  /** Ground plane: v where the ground meets the facade, and v of the horizon (from the top). */
  floor?: { v: number; horizon: number };
  /** A point that lies on the facade (u from the left, v from the top). */
  anchor: { u: number; v: number };
  /** The door opening in the picture (u from the left, v from the top). */
  door?: { u0: number; v0: number; u1: number; v1: number; leaves: Leaf[] };
  interior?: { color: string; depth: string; aspect: number };
};

export type FilmState = {
  /** 0..1, the line drawing appears. */
  sketch: number;
  /** 0..1 from the bottom: where the drawing turns into bare structure. */
  frontA: number;
  /** 0..1 from the bottom: where the structure turns into the finished house. */
  frontB: number;
  /** 0..1, the camera walks up to the door. */
  dolly: number;
  /** 0..1, the camera crosses the threshold. */
  through: number;
  /** 0..1, the door swings open. */
  open: number;
  /** 0..1, the camera drifts inside the room. */
  inside: number;
};

const Z0 = 1.452;
const MARGIN = 1.05;
const NEAR = 0.012;
const FAR = 12;

const HEAD = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`;

/** Everything that stands in the scene: the picture itself, the door leaves and the frame around the door. */
const sceneVertex = /* glsl */ `${HEAD}
layout(location = 0) in vec3 position;
layout(location = 1) in vec2 uv;
uniform mat4 uView;
uniform mat4 uProjection;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = uProjection * uView * vec4(position, 1.0);
}`;

const reliefFragment = /* glsl */ `${HEAD}
out vec4 outColor;
uniform sampler2D uColor;
uniform sampler2D uInk;
uniform sampler2D uDepth;
uniform float uSketch;
uniform float uFrontA;
uniform float uFrontB;
uniform float uHole;
uniform float uGlow;
uniform float uDim;
uniform float uAspect;
uniform float uRef;
uniform vec4 uDoor;
uniform vec3 uLens;
in vec2 vUv;

const vec3 PAPER = vec3(0.039, 0.082, 0.137);
const vec3 LINE = vec3(0.78, 0.90, 1.0);
const vec3 GOLD = vec3(0.925, 0.725, 0.36);

float gridLine(vec2 cell) {
  vec2 g = abs(fract(cell - 0.5) - 0.5) / fwidth(cell);
  return 1.0 - min(min(g.x, g.y), 1.0);
}

void main() {
  if (uHole > 0.5 && vUv.x > uDoor.x && vUv.x < uDoor.z && vUv.y > uDoor.y && vUv.y < uDoor.w) discard;

  vec3 photo = texture(uColor, vUv).rgb;
  float ink = texture(uInk, vUv).r;
  float depth = texture(uDepth, vUv).r;
  float lum = dot(photo, vec3(0.299, 0.587, 0.114));
  float y = 1.0 - vUv.y;
  vec2 p = vUv * vec2(uAspect, 1.0);

  // Stage 1: working drawing on blueprint paper.
  vec2 cell = p * 26.0;
  vec3 blueprint = PAPER + vec3(0.16, 0.30, 0.48) * (gridLine(cell) * 0.07 + gridLine(cell / 4.0) * 0.10);
  float reach = distance(p, vec2(uAspect * 0.5, 0.56));
  float drawn = smoothstep(reach - 0.18, reach + 0.02, uSketch * (uAspect * 0.62 + 0.75) - 0.16);
  vec3 plan = mix(blueprint, LINE, clamp(ink, 0.0, 1.0) * 0.94);
  blueprint = mix(blueprint, LINE, clamp(ink * drawn, 0.0, 1.0) * 0.94);

  // Stage 2: concrete structure, dark openings, scaffolding in front of the facade.
  float facade = 1.0 - smoothstep(0.055, 0.12, abs(depth - uRef));
  float warm = smoothstep(0.10, 0.30, photo.r - photo.b) * smoothstep(0.30, 0.62, lum);
  vec3 concrete = mix(vec3(0.065, 0.075, 0.09), vec3(0.74, 0.76, 0.78), pow(lum, 0.78));
  concrete = mix(concrete, vec3(0.085, 0.095, 0.11), warm * 0.9);
  vec2 bay = p * vec2(21.0, 13.0);
  vec2 pole = abs(fract(bay - 0.5) - 0.5) / fwidth(bay);
  float scaffold = 1.0 - min(min(pole.x, pole.y) * 0.55, 1.0);
  float brace = abs(fract((bay.x + bay.y) * 0.5) - 0.5) / fwidth((bay.x + bay.y) * 0.5);
  scaffold = max(scaffold, (1.0 - min(brace * 0.8, 1.0)) * 0.45);
  vec3 structure = mix(concrete, vec3(0.80, 0.56, 0.24), scaffold * facade * 0.62);
  structure = mix(structure, LINE * 0.85, ink * 0.16);

  float aboveA = smoothstep(uFrontA - 0.008, uFrontA + 0.008, y);
  float aboveB = smoothstep(uFrontB - 0.008, uFrontB + 0.008, y);
  vec3 color = mix(structure, blueprint, aboveA);
  color = mix(photo, color, aboveB);

  // Level lines between the stages.
  float liveA = step(0.002, uFrontA) * step(uFrontA, 0.998);
  float liveB = step(0.002, uFrontB) * step(uFrontB, 0.998);
  color += LINE * exp(-abs(y - uFrontA) * 420.0) * 0.85 * liveA;
  color += GOLD * exp(-abs(y - uFrontB) * 420.0) * 1.0 * liveB;
  color += GOLD * 0.12 * smoothstep(uFrontB - 0.09, uFrontB, y) * (1.0 - aboveB) * liveB;
  color += LINE * 0.07 * smoothstep(uFrontA - 0.07, uFrontA, y) * (1.0 - aboveA) * liveA;

  // Light spilling out while the door opens.
  vec2 center = (uDoor.xy + uDoor.zw) * 0.5;
  vec2 halfSize = (uDoor.zw - uDoor.xy) * 0.5;
  vec2 q = (vUv - center) / halfSize;
  float away = length(max(abs(q) - 1.0, 0.0) * vec2(1.0, 0.55));
  color += vec3(1.0, 0.70, 0.40) * uGlow * 0.30 * exp(-away * 1.5);

  // The lens: a round window onto the other state. Over the drawing it shows the finished
  // house, over the finished house it shows the drawing.
  if (uLens.z > 0.5) {
    float gap = distance(gl_FragCoord.xy, uLens.xy) - uLens.z;
    vec3 other = mix(plan, photo * 1.06, aboveB);
    color = mix(color, other, 1.0 - smoothstep(-1.5, 1.5, gap));
    color = mix(color, GOLD, (1.0 - smoothstep(1.0, 2.8, abs(gap))) * 0.95);
    color += GOLD * 0.16 * exp(-max(gap, 0.0) * 0.045) * step(0.0, gap);
  }

  outColor = vec4(color * uDim, 1.0);
}`;

const leafFragment = /* glsl */ `${HEAD}
out vec4 outColor;
uniform sampler2D uColor;
uniform float uShade;
uniform float uDim;
in vec2 vUv;
void main() {
  vec3 c = texture(uColor, vUv).rgb;
  outColor = vec4(c * uShade * uDim, 1.0);
}`;

/** Wood in one colour; the frame of the door gets darker with its depth, which travels in uv.x. */
const plainFragment = /* glsl */ `${HEAD}
uniform vec3 uNear;
uniform vec3 uFar;
in vec2 vUv;
out vec4 outColor;
void main() {
  outColor = vec4(mix(uNear, uFar, vUv.x), 1.0);
}`;

const backdropVertex = /* glsl */ `${HEAD}
layout(location = 0) in vec3 position;
layout(location = 1) in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.999, 1.0);
}`;

const backdropFragment = /* glsl */ `${HEAD}
out vec4 outColor;
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform vec2 uCover;
uniform vec2 uShift;
uniform float uScale;
uniform float uExposure;
in vec2 vUv;
void main() {
  vec2 uv = (vUv - 0.5) * uCover / uScale + 0.5;
  uv.y = 1.0 - uv.y;
  float d = texture(uDepth, uv).r;
  uv += (d - 0.32) * uShift;
  vec3 c = texture(uColor, clamp(uv, 0.001, 0.999)).rgb;
  vec2 v = vUv - 0.5;
  c *= 1.0 - dot(v, v) * 0.55;
  outColor = vec4(c * uExposure, 1.0);
}`;

const ease = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
/** Colours are used as they are, like the photos. */
const tone = (hex: number): [number, number, number] => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
const WOOD = tone(0x4a2b16);
const FRAME_NEAR = tone(0x3b2414);
const FRAME_FAR = tone(0x150d08);

type Mesh = { vao: WebGLVertexArrayObject; count: number; indexed: boolean };
type Leaves = { hinge: number; dir: number; face: Mesh; slab: Mesh };

/**
 * A still picture with depth, placed in 3D space. The camera can walk up to the door, the
 * leaf turns on its hinge, and the room is visible behind the opening. The same scene opens
 * the Sangga Wastu demo; the lens under the pointer is only here.
 *
 * It talks to WebGL directly: the scene is five small meshes, and a 3D library for that would weigh
 * more than all its pictures on a phone. Loading is cut into pieces of one frame each (decoding happens
 * off the main thread), so the page keeps scrolling smoothly while the scene gets ready behind it.
 */
export class Film {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private source: FilmSource;
  private programs: { relief: Program; leaf: Program; plain: Program; backdrop: Program };
  private textures: { color?: WebGLTexture; ink?: WebGLTexture; depth?: WebGLTexture; room?: WebGLTexture; roomDepth?: WebGLTexture } = {};
  private buffers: WebGLBuffer[] = [];
  private meshes: Mesh[] = [];
  private relief?: Mesh;
  private backdrop?: Mesh;
  private jamb?: Mesh;
  private leaves: Leaves[] = [];
  /** Depth of the facade in the depth map. */
  private ref = 0;
  private state: FilmState = { sketch: 0, frontA: 0, frontB: 0, dolly: 0, through: 0, open: 0, inside: 0 };
  private pointer = { x: 0, y: 0 };
  private lens = { x: 0, y: 0, radius: 0 };
  private doorCenter = { x: 0, y: 0 };
  private doorWidth = 0;
  private width = 1;
  private height = 1;
  private ratio = 1;
  private quality = 1;
  private cover = { x: 1, y: 1 };
  private projection: Mat4 = matrices.identity();
  private view: Mat4 = matrices.identity();
  private disposed = false;
  ready = false;

  constructor(canvas: HTMLCanvasElement, source: FilmSource) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: "high-performance" });
    if (!gl || gl.isContextLost()) throw new Error("no WebGL 2");
    this.canvas = canvas;
    this.source = source;
    this.gl = gl;
    this.programs = {
      relief: compile(gl, sceneVertex, reliefFragment),
      leaf: compile(gl, sceneVertex, leafFragment),
      plain: compile(gl, sceneVertex, plainFragment),
      backdrop: compile(gl, backdropVertex, backdropFragment),
    };
  }

  async load(): Promise<void> {
    const { gl, source } = this;
    const [color, ink, depth, room, roomDepth] = await Promise.all([
      loadPicture(source.color),
      loadPicture(source.ink),
      loadPicture(source.depth, true),
      source.interior ? loadPicture(source.interior.color) : null,
      source.interior ? loadPicture(source.interior.depth, true) : null,
    ]);
    const pictures = [color, ink, depth, room, roomDepth];
    const anisotropic = gl.getExtension("EXT_texture_filter_anisotropic");
    const sharpness = anisotropic ? Math.min(8, gl.getParameter(anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number) : 1;

    // One piece of work for each frame.
    const steps: (() => void)[] = [
      () => this.buildRelief(depth),
      () => {
        this.textures.color = upload(gl, color, true);
        if (anisotropic) gl.texParameterf(gl.TEXTURE_2D, anisotropic.TEXTURE_MAX_ANISOTROPY_EXT, sharpness);
      },
      () => {
        this.textures.ink = upload(gl, ink, true);
        this.textures.depth = upload(gl, depth, false);
      },
    ];
    if (room && roomDepth) {
      steps.push(() => {
        this.textures.room = upload(gl, room, true);
        this.textures.roomDepth = upload(gl, roomDepth, false);
        this.backdrop = this.mesh([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3]);
      });
    }
    if (source.door) steps.push(() => this.buildDoor(source.door!));
    try {
      for (const step of steps) {
        await nextFrame();
        if (this.disposed) return;
        step();
      }
    } finally {
      for (const picture of pictures) if (picture && "close" in picture) picture.close();
    }
    await linked(gl, Object.values(this.programs));
    if (this.disposed) return;
    this.resize();

    // Drivers finish a shader when it is first used. That happens here, in one corner pixel, and not in
    // the middle of the walk to the door.
    await nextFrame();
    if (this.disposed) return;
    const kept = this.state;
    this.state = { ...kept, dolly: 0.5, open: 0.5 };
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, 1, 1);
    this.draw();
    gl.disable(gl.SCISSOR_TEST);
    this.state = kept;
    this.ready = true;
  }

  private mesh(positions: ArrayLike<number>, uvs: ArrayLike<number>, index?: ArrayLike<number>): Mesh {
    const { gl } = this;
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    const fill = (target: number, data: Float32Array | Uint32Array) => {
      const buffer = gl.createBuffer()!;
      this.buffers.push(buffer);
      gl.bindBuffer(target, buffer);
      gl.bufferData(target, data, gl.STATIC_DRAW);
    };
    fill(gl.ARRAY_BUFFER, positions instanceof Float32Array ? positions : new Float32Array(positions));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    fill(gl.ARRAY_BUFFER, uvs instanceof Float32Array ? uvs : new Float32Array(uvs));
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
    if (index) fill(gl.ELEMENT_ARRAY_BUFFER, index instanceof Uint32Array ? index : new Uint32Array(index));
    gl.bindVertexArray(null);
    const mesh = { vao, count: index ? index.length : positions.length / 3, indexed: Boolean(index) };
    this.meshes.push(mesh);
    return mesh;
  }

  /** Every point moves along its original line of sight, so the first frame matches the picture exactly. */
  private buildRelief(depth: ImageBitmap | HTMLImageElement) {
    const { aspect, relief, anchor, door } = this.source;
    const cols = aspect >= 1 ? 256 : 144;
    const rows = Math.round(cols / aspect);
    const probe = document.createElement("canvas");
    probe.width = cols + 1;
    probe.height = rows + 1;
    const context = probe.getContext("2d", { willReadFrequently: true })!;
    context.drawImage(depth, 0, 0, cols + 1, rows + 1);
    const pixels = context.getImageData(0, 0, cols + 1, rows + 1).data;
    const at = (i: number, j: number) => pixels[(j * (cols + 1) + i) * 4]! / 255;
    const ref = at(Math.round(anchor.u * cols), Math.round(anchor.v * rows));

    // The facade stays flat so its straight lines do not bend as the camera moves in. Only things in
    // front of it (trees, plants) and the ground plane, worked out from the perspective, get distance.
    const dead = this.source.dead ?? 0.05;
    const floor = this.source.floor;
    const positions = new Float32Array((cols + 1) * (rows + 1) * 3);
    const uvs = new Float32Array((cols + 1) * (rows + 1) * 2);
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const u = i / cols;
        const v = j / rows;
        const over = at(i, j) - ref - dead;
        // Above the ground line everything follows the facade; tree crowns are not pulled forward.
        const lift = floor ? ease(clamp01((v - (floor.v - 0.1)) / 0.08)) : 1;
        let near = 1 + relief * lift * (over > 0 ? (over * over) / (over + 0.03) : 0);
        if (door) {
          const cx = (door.u0 + door.u1) / 2;
          const cy = (door.v0 + door.v1) / 2;
          const dx = Math.abs(u - cx) / ((door.u1 - door.u0) * 1.6);
          const dy = Math.abs(v - cy) / ((door.v1 - door.v0) * 0.72);
          const flat = 1 - ease(clamp01((Math.max(dx, dy) - 1) / 0.5));
          near = near + (1 - near) * flat;
        }
        if (floor && v > floor.v) near = Math.max(near, 1 + (v - floor.v) / (floor.v - floor.horizon));
        const z = Z0 / Math.min(7.5, near);
        const k = (j * (cols + 1) + i) * 3;
        positions[k] = ((u - 0.5) * aspect * z) / Z0;
        positions[k + 1] = ((0.5 - v) * z) / Z0;
        positions[k + 2] = -z;
        const t = (j * (cols + 1) + i) * 2;
        uvs[t] = u;
        uvs[t + 1] = v;
      }
    }
    const index = new Uint32Array(cols * rows * 6);
    let n = 0;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = j * (cols + 1) + i;
        const b = a + 1;
        const c = a + cols + 1;
        const e = c + 1;
        index[n++] = a;
        index[n++] = c;
        index[n++] = b;
        index[n++] = b;
        index[n++] = c;
        index[n++] = e;
      }
    }
    this.ref = ref;
    this.relief = this.mesh(positions, uvs, index);
  }

  private buildDoor(door: NonNullable<FilmSource["door"]>) {
    const { aspect } = this.source;
    const x0 = (door.u0 - 0.5) * aspect;
    const x1 = (door.u1 - 0.5) * aspect;
    const yTop = 0.5 - door.v0;
    const yBottom = 0.5 - door.v1;
    const width = x1 - x0;
    const height = yTop - yBottom;
    this.doorCenter = { x: (x0 + x1) / 2, y: (yTop + yBottom) / 2 };
    this.doorWidth = width;
    const thickness = width * 0.045;

    // A leaf is a thin slab of wood with its part of the photo on the front. Its points are measured from the hinge.
    for (const leaf of door.leaves) {
      const hinge = x0 + width * leaf.hinge;
      const left = x0 + width * leaf.from - 0.0015 - hinge;
      const right = x0 + width * leaf.to + 0.0015 - hinge;
      const half = (height + 0.003) / 2;
      const uA = door.u0 + (door.u1 - door.u0) * leaf.from;
      const uB = door.u0 + (door.u1 - door.u0) * leaf.to;
      const face = this.mesh([left, half, 0.0008, right, half, 0.0008, left, -half, 0.0008, right, -half, 0.0008], [uA, door.v0, uB, door.v0, uA, door.v1, uB, door.v1], [0, 2, 1, 2, 3, 1]);
      const corners = [0, -thickness].flatMap((z) => [left, half, z, right, half, z, right, -half, z, left, -half, z]);
      const sides = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 5, 4, 1, 2, 6, 5, 2, 3, 7, 6, 3, 0, 4, 7];
      const index = [0, 4, 8, 12, 16, 20].flatMap((k) => [sides[k]!, sides[k + 1]!, sides[k + 2]!, sides[k]!, sides[k + 2]!, sides[k + 3]!]);
      const slab = this.mesh(corners, new Float32Array(16), index);
      this.leaves.push({ hinge, dir: (leaf.from + leaf.to) / 2 >= leaf.hinge ? 1 : -1, face, slab });
    }

    // Door frame: a short tunnel behind the opening, so the wall has thickness as the camera passes.
    const zFront = -Z0;
    const zBack = -Z0 - width * 0.3;
    const corners: [number, number][] = [
      [x0, yBottom],
      [x1, yBottom],
      [x1, yTop],
      [x0, yTop],
    ];
    const vertices: number[] = [];
    const shade: number[] = [];
    for (let side = 0; side < 4; side++) {
      const [ax, ay] = corners[side]!;
      const [bx, by] = corners[(side + 1) % 4]!;
      vertices.push(ax, ay, zFront, bx, by, zFront, bx, by, zBack, ax, ay, zFront, bx, by, zBack, ax, ay, zBack);
      for (const far of [0, 0, 1, 0, 1, 1]) shade.push(far, 0);
    }
    this.jamb = this.mesh(vertices, shade);
  }

  /** Where a point of the picture is on screen, so labels can follow it. */
  project(u: number, v: number): { x: number; y: number } {
    const [x, y] = matrices.project(this.projection, this.view, (u - 0.5) * this.source.aspect, 0.5 - v, -Z0);
    return { x: (x * 0.5 + 0.5) * this.width, y: (0.5 - y * 0.5) * this.height };
  }

  setPointer(x: number, y: number) {
    this.pointer = { x, y };
  }

  /** The round window onto the other state, in CSS pixels from the top left of the stage. */
  setLens(x: number, y: number, radius: number) {
    this.lens = { x, y, radius };
  }

  set(state: Partial<FilmState>) {
    Object.assign(this.state, state);
  }

  /** Draws with fewer pixels (1 = as sharp as the screen allows) for a device that cannot keep up. False if nothing is left to give. */
  setQuality(quality: number): boolean {
    const before = this.ratio;
    this.quality = quality;
    this.resize();
    return this.ratio !== before;
  }

  resize() {
    const box = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(box.width));
    const height = Math.max(1, Math.round(box.height));
    this.width = width;
    this.height = height;
    const full = Math.min(window.devicePixelRatio || 1, width < 760 ? 2 : 1.75);
    this.ratio = Math.min(full, Math.max(1, full * this.quality));
    const columns = Math.floor(width * this.ratio);
    const rows = Math.floor(height * this.ratio);
    // Setting the size empties the canvas, also when it stays the same.
    if (this.canvas.width !== columns) this.canvas.width = columns;
    if (this.canvas.height !== rows) this.canvas.height = rows;
    const view = width / height;
    const { aspect } = this.source;
    // The picture always covers the stage. Only the camera's field of view changes.
    const visible = view > aspect ? aspect / view : 1;
    this.projection = matrices.perspective(visible / MARGIN / 2 / Z0, view, NEAR, FAR);
    if (this.source.interior) {
      const inner = this.source.interior.aspect;
      this.cover = view > inner ? { x: 1, y: inner / view } : { x: view / inner, y: 1 };
    }
  }

  render() {
    if (this.ready) this.draw();
  }

  private paint(mesh: Mesh) {
    const { gl } = this;
    gl.bindVertexArray(mesh.vao);
    if (mesh.indexed) gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_INT, 0);
    else gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  }

  private bind(program: Program, name: string, unit: number, texture: WebGLTexture | undefined) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture ?? null);
    gl.uniform1i(program.at(name), unit);
  }

  private draw() {
    const { gl, state: s, programs, textures, pointer, ratio } = this;
    if (!this.relief || gl.isContextLost()) return;
    const hasDoor = this.leaves.length > 0;
    const travelling = s.dolly > 0.0005 || s.open > 0.0005;

    // The distance to the door shrinks exponentially, which makes the approach feel even.
    const rate = 3.1;
    const left = (Math.exp(-rate * s.dolly) - Math.exp(-rate)) / (1 - Math.exp(-rate));
    const deep = this.doorWidth * 0.3;
    const z = -(Z0 * (1 - left)) - s.through * (deep + 0.05);
    // The camera walks straight to the middle of the door.
    const settle = 1 - left;
    const calm = 1 - clamp01(s.dolly * 1.6);
    const targetX = hasDoor ? this.doorCenter.x * settle : 0;
    const targetY = hasDoor ? this.doorCenter.y * settle : 0;
    this.view = matrices.camera(targetX + pointer.x * 0.03 * calm, targetY - pointer.y * 0.018 * calm, z, pointer.y * 0.006 * calm, -pointer.x * 0.01 * calm);

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.disable(gl.BLEND);
    gl.colorMask(true, true, true, true);
    gl.depthMask(true);
    gl.frontFace(gl.CCW);
    gl.cullFace(gl.BACK);
    gl.clearColor(0.003, 0.0075, 0.0168, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // The room behind the door fills the whole picture; the facade is drawn over it with a hole for the door.
    if (this.backdrop && travelling) {
      const program = programs.backdrop;
      gl.useProgram(program.handle);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      this.bind(program, "uColor", 0, textures.room);
      this.bind(program, "uDepth", 1, textures.roomDepth);
      const arrive = ease(clamp01((s.dolly - 0.25) / 0.75));
      const drift = 0.012 + 0.02 * s.inside;
      gl.uniform2f(program.at("uCover"), this.cover.x, this.cover.y);
      gl.uniform2f(program.at("uShift"), -pointer.x * drift, pointer.y * drift * 0.6);
      gl.uniform1f(program.at("uScale"), 1.34 - 0.3 * arrive + 0.07 * s.inside);
      gl.uniform1f(program.at("uExposure"), 1.28 - 0.28 * ease(clamp01(s.through * 0.6 + s.inside)));
      this.paint(this.backdrop);
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    const dim = 1 - 0.55 * ease(clamp01((s.dolly - 0.62) / 0.38));

    if (hasDoor && travelling) {
      const angle = ease(s.open) * 1.5;
      const shade = 1 - 0.5 * Math.sin(angle) + 0.25 * s.open * Math.cos(angle);
      const placed = this.leaves.map((leaf) => ({ ...leaf, view: matrices.hinge(this.view, leaf.hinge, this.doorCenter.y, -Z0, leaf.dir * angle) }));

      gl.useProgram(programs.plain.handle);
      gl.disable(gl.CULL_FACE);
      gl.uniformMatrix4fv(programs.plain.at("uProjection"), false, this.projection);
      gl.uniformMatrix4fv(programs.plain.at("uView"), false, this.view);
      gl.uniform3fv(programs.plain.at("uNear"), FRAME_NEAR);
      gl.uniform3fv(programs.plain.at("uFar"), FRAME_FAR);
      if (this.jamb) this.paint(this.jamb);
      gl.uniform3fv(programs.plain.at("uNear"), WOOD);
      gl.uniform3fv(programs.plain.at("uFar"), WOOD);
      for (const leaf of placed) {
        gl.uniformMatrix4fv(programs.plain.at("uView"), false, leaf.view);
        this.paint(leaf.slab);
      }

      gl.useProgram(programs.leaf.handle);
      gl.enable(gl.CULL_FACE);
      this.bind(programs.leaf, "uColor", 0, textures.color);
      gl.uniformMatrix4fv(programs.leaf.at("uProjection"), false, this.projection);
      gl.uniform1f(programs.leaf.at("uShade"), shade);
      gl.uniform1f(programs.leaf.at("uDim"), 0.55 + dim * 0.45);
      for (const leaf of placed) {
        gl.uniformMatrix4fv(programs.leaf.at("uView"), false, leaf.view);
        this.paint(leaf.face);
      }
    }

    const program = programs.relief;
    const door = this.source.door;
    gl.useProgram(program.handle);
    gl.enable(gl.CULL_FACE);
    this.bind(program, "uColor", 0, textures.color);
    this.bind(program, "uInk", 1, textures.ink);
    this.bind(program, "uDepth", 2, textures.depth);
    gl.uniformMatrix4fv(program.at("uProjection"), false, this.projection);
    gl.uniformMatrix4fv(program.at("uView"), false, this.view);
    gl.uniform1f(program.at("uSketch"), s.sketch);
    gl.uniform1f(program.at("uFrontA"), s.frontA);
    gl.uniform1f(program.at("uFrontB"), s.frontB);
    gl.uniform1f(program.at("uHole"), hasDoor && travelling ? 1 : 0);
    gl.uniform1f(program.at("uGlow"), s.open);
    gl.uniform1f(program.at("uDim"), dim);
    gl.uniform1f(program.at("uAspect"), this.source.aspect);
    gl.uniform1f(program.at("uRef"), this.ref);
    gl.uniform3f(program.at("uLens"), this.lens.x * ratio, (this.height - this.lens.y) * ratio, this.lens.radius * ratio);
    if (door) gl.uniform4f(program.at("uDoor"), door.u0, door.v0, door.u1, door.v1);
    else gl.uniform4f(program.at("uDoor"), 2, 2, 2, 2);
    this.paint(this.relief);
    gl.bindVertexArray(null);
  }

  dispose() {
    this.disposed = true;
    this.ready = false;
    const { gl } = this;
    for (const mesh of this.meshes) gl.deleteVertexArray(mesh.vao);
    for (const buffer of this.buffers) gl.deleteBuffer(buffer);
    for (const texture of Object.values(this.textures)) gl.deleteTexture(texture);
    for (const program of Object.values(this.programs)) gl.deleteProgram(program.handle);
  }
}

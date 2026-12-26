/** The few pieces of WebGL and matrix arithmetic the scene on the home page needs. */

export type Program = { handle: WebGLProgram; shaders: WebGLShader[]; at: (uniform: string) => WebGLUniformLocation | null };

/** Starts compiling a shader pair and does not wait for it; `linked` does. */
export function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string): Program {
  const handle = gl.createProgram()!;
  const shaders = ([
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const).map(([type, source]) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(handle, shader);
    return shader;
  });
  gl.linkProgram(handle);
  const known = new Map<string, WebGLUniformLocation | null>();
  const at = (uniform: string) => {
    if (!known.has(uniform)) known.set(uniform, gl.getUniformLocation(handle, uniform));
    return known.get(uniform)!;
  };
  return { handle, shaders, at };
}

/** A frame later. Pages in the background get no frames, so a timer steps in there. */
export function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(resolve, 250);
    requestAnimationFrame(() => {
      window.clearTimeout(timer);
      resolve();
    });
  });
}

/** Waits until the shaders are ready. Asking for the result earlier would stop the page until the driver is done. */
export async function linked(gl: WebGL2RenderingContext, programs: Program[]): Promise<void> {
  const parallel = gl.getExtension("KHR_parallel_shader_compile") as { COMPLETION_STATUS_KHR: number } | null;
  for (const { handle, shaders } of programs) {
    // A lost context answers null, and the check below ends the wait.
    for (let tries = 0; parallel && tries < 600 && gl.getProgramParameter(handle, parallel.COMPLETION_STATUS_KHR) === false; tries++) await nextFrame();
    if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(handle) || "shader failed");
    for (const shader of shaders) gl.deleteShader(shader);
  }
}

/**
 * Loads a picture ready to be drawn: decoded away from the main thread where the browser can do that.
 * `small` pictures decode in no time and stay ordinary images.
 */
export async function loadPicture(src: string, small = false): Promise<ImageBitmap | HTMLImageElement> {
  if (!small && "createImageBitmap" in window) {
    try {
      const response = await fetch(src);
      if (response.ok) return await createImageBitmap(await response.blob());
    } catch {
      /* the plain way below */
    }
  }
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`could not load ${src}`));
    image.src = src;
  });
}

/** Puts a picture into a texture, which stays bound. With `mipmaps` it also looks right when drawn smaller. */
export function upload(gl: WebGL2RenderingContext, picture: ImageBitmap | HTMLImageElement, mipmaps: boolean): WebGLTexture {
  const texture = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
  return texture;
}

/** Sixteen numbers, column by column, the way WebGL reads them. */
export type Mat4 = number[];

export const matrices = {
  identity: (): Mat4 => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],

  /** `slope` is the tangent of half the vertical field of view. */
  perspective: (slope: number, aspect: number, near: number, far: number): Mat4 => [1 / (slope * aspect), 0, 0, 0, 0, 1 / slope, 0, 0, 0, 0, -(far + near) / (far - near), -1, 0, 0, (-2 * far * near) / (far - near), 0],

  /** What a camera at (x, y, z) sees that is tilted by `pitch` and then turned by `yaw`. */
  camera(x: number, y: number, z: number, pitch: number, yaw: number): Mat4 {
    const [a, b, c, d] = [Math.cos(pitch), Math.sin(pitch), Math.cos(yaw), Math.sin(yaw)];
    // The axes of the camera, one after the other: right, up, back.
    const right = [c, b * d, -a * d] as const;
    const up = [0, a, b] as const;
    const back = [d, -b * c, a * c] as const;
    const from = (axis: readonly [number, number, number]) => -(axis[0] * x + axis[1] * y + axis[2] * z);
    return [right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, from(right), from(up), from(back), 1];
  },

  /** `view` for something that hangs at (x, y, z) and turns around its upright axis. */
  hinge(view: Mat4, x: number, y: number, z: number, angle: number): Mat4 {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const out = [...view];
    for (let row = 0; row < 4; row++) {
      const [a, b, c, d] = [view[row]!, view[4 + row]!, view[8 + row]!, view[12 + row]!];
      out[row] = a * cos - c * sin;
      out[8 + row] = a * sin + c * cos;
      out[12 + row] = a * x + b * y + c * z + d;
    }
    return out;
  },

  /** Where a point lands on the screen, both ways from -1 to 1. */
  project(projection: Mat4, view: Mat4, x: number, y: number, z: number): [number, number] {
    const eye = [0, 1, 2].map((row) => view[row]! * x + view[4 + row]! * y + view[8 + row]! * z + view[12 + row]!);
    const depth = -eye[2]!;
    return [(projection[0]! * eye[0]!) / depth, (projection[5]! * eye[1]!) / depth];
  },
};

"use client";

import { useId, useRef, useState } from "react";
import { Avatar } from "../Avatar";
import { Icon } from "../Icon";
import { useLang } from "../LangProvider";
import { accountText, errorText } from "./text";

/** The photo is shrunk to this many pixels on its longer side before it leaves the browser. */
export const AVATAR_PIXELS = 320;
const MAX_FILE_BYTES = 12 * 1024 * 1024;

/**
 * Shrinks a photo to a small square in the browser and returns it as a data URL, so
 * the server only ever receives a few dozen kilobytes. WebP where the browser can
 * write it, JPEG elsewhere.
 */
export async function shrinkPhoto(file: File, pixels = AVATAR_PIXELS): Promise<string> {
  const bitmap = await loadImage(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const size = Math.min(pixels, side);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas");
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  if ("close" in bitmap) bitmap.close();
  const webp = canvas.toDataURL("image/webp", 0.86);
  return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.86);
}

async function loadImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // Fall through to the <img> route below, for formats createImageBitmap cannot read.
    }
  }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("image"));
      image.src = url;
    });
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/**
 * Picks a profile photo. The chosen picture is shown at once and travels with the
 * surrounding form as a hidden field; "Remove" sends a flag instead.
 */
export function AvatarPicker({ name, current, isDefault = false }: { name: string; current: string | null; isDefault?: boolean }) {
  const lang = useLang();
  const t = accountText[lang].account;
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<string>("");
  const [removed, setRemoved] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function pick(file: File | undefined) {
    if (!file) return;
    setError("");
    if (file.size > MAX_FILE_BYTES) return setError("photo_big");
    setBusy(true);
    try {
      setPhoto(await shrinkPhoto(file));
      setRemoved(false);
    } catch {
      setError("photo");
    } finally {
      setBusy(false);
    }
  }

  const shown = removed ? null : photo || current;
  const canRemove = Boolean(photo || (current && !isDefault)) && !removed;
  return (
    <div className="avatar-picker">
      <input type="hidden" name="avatar" value={photo} />
      <input type="hidden" name="avatar_remove" value={removed ? "1" : ""} />
      <input ref={input} id={id} type="file" accept="image/*" className="avatar-file" aria-label={t.choosePhoto} tabIndex={-1} onChange={(event) => void pick(event.target.files?.[0])} />
      <Avatar name={name} src={shown} size={88} className="avatar-picker-preview" />
      <div className="avatar-picker-body">
        <div className="avatar-picker-actions">
          <button className="btn btn-sm" type="button" onClick={() => input.current?.click()} disabled={busy} aria-busy={busy}>
            <Icon name="plus" />
            {shown ? t.changePhoto : t.choosePhoto}
          </button>
          {canRemove ? (
            <button
              className="btn btn-sm"
              type="button"
              onClick={() => {
                setPhoto("");
                setRemoved(true);
                if (input.current) input.current.value = "";
              }}
            >
              <Icon name="close" />
              {t.removePhoto}
            </button>
          ) : null}
        </div>
        <p className="avatar-picker-note" aria-live="polite">
          {error ? <span className="is-error">{errorText(lang, error)}</span> : photo ? t.photoReady : removed ? t.photoRemoved : isDefault && current ? t.photoDefault : accountText[lang].register.photoHint}
        </p>
      </div>
    </div>
  );
}

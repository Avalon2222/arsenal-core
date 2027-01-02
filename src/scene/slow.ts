const late = new Set<string>();

/**
 * Tells the style sheet that a scene had to give up sharpness on this device, or got it back. Blurred glass
 * costs a graphics chip more than it shows, so globals.css does without it on <html class="slow-device">.
 */
export function noteQuality(scene: string, quality: number): void {
  if (quality <= 0.64) late.add(scene);
  else if (quality === 1) late.delete(scene);
  document.documentElement.classList.toggle("slow-device", late.size > 0);
}

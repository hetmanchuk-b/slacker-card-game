// Presentation-only inputs: public pile index/count and viewport-derived scale.
// No card identifiers, faces, game authority, time or random state participates.
export function publicCardLayout(index: number, count: number, requestedScale: number) {
  const scale = Math.min(requestedScale, 5.6);
  // Preserve the existing zone between deck/discard, including rotated corners.
  const room = Math.max(0, 6.6 - scale * 1.08 - 0.4);
  const step = count > 1 ? Math.min(scale * 0.32, room / (count - 1)) : 0;
  const slot = index % 7;
  const dx = [0, 0.6, -1, 0.8, -0.4, 1, -0.7][slot]!;
  const dy = [0, -0.7, 0.6, -1, 0.4, 0.9, -0.3][slot]!;
  const turn = [0, -0.8, 0.6, -0.4, 1, -0.7, 0.3][slot]!;
  const center = (index - (count - 1) / 2) * step;
  // Taper scatter for dense piles, retaining ordered exposed edges at narrow sizes.
  const offset = dx * Math.min(scale * 0.025, step * 0.12);
  return {
    x: Math.max(-room / 2, Math.min(room / 2, center + offset)),
    y: 0.6 + dy * scale * 0.012,
    z: 0.08 + index * 0.02,
    rotation: turn * 0.035 * Math.min(1, step / (scale * 0.16)),
    scale,
  };
}

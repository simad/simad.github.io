export function getFlingTrigger(pointerType, hoverCapable) {
  if (pointerType === 'touch') return 'tap';
  if (pointerType === 'mouse' && hoverCapable) return 'hover';
  return null;
}

export function createFlingDropFrames(rect, viewport) {
  const drop = Math.round(viewport.height - rect.top + 24);
  const direction = rect.left + rect.width / 2 < viewport.width / 2 ? -1 : 1;
  const outward = Math.round(Math.min(160, Math.max(72, viewport.width * 0.14))) * direction;
  const position = (x, y) => `${Math.round(x)}px ${Math.round(y)}px`;

  return [
    { offset: 0, opacity: 1, translate: '0 0', rotate: '0deg', scale: 1 },
    { offset: 0.14, opacity: 1, translate: position(outward * 0.06, -10), rotate: `${8 * direction}deg`, scale: 1.03 },
    { offset: 0.55, opacity: 1, translate: position(outward * 0.55, drop * 0.38), rotate: `${20 * direction}deg`, scale: 1 },
    { offset: 0.88, opacity: 1, translate: position(outward * 0.9, drop * 0.82), rotate: `${30 * direction}deg`, scale: 1 },
    { offset: 1, opacity: 0, translate: position(outward, drop), rotate: `${36 * direction}deg`, scale: 1 },
  ];
}

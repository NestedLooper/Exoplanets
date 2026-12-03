// How far back the camera must sit for a planet to fit across a viewer of this shape. A tall, narrow viewer (a phone)
// has a narrow horizontal view, so the planet is cropped unless the camera backs off; a wide one keeps its base distance.
const FOV_DEGREES = 45          // the viewer's camera
const PLANET_RADIUS = 1.8       // Planet's large visual radius
const MARGIN = 1.35             // breathing room round the planet, as a multiple of its radius

export function fitDistance(aspect: number, base: number): number {
  if (!Number.isFinite(aspect) || aspect <= 0) return base
  const halfWidthNeeded = PLANET_RADIUS * MARGIN
  const needed = halfWidthNeeded / (Math.tan((FOV_DEGREES / 2) * (Math.PI / 180)) * aspect)
  return Math.max(base, needed)
}

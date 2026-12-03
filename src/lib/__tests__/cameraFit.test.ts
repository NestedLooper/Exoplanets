import { fitDistance } from '../cameraFit'

describe('fitDistance', () => {
  const FOV = 45
  const halfWidthAt = (distance: number, aspect: number) => distance * Math.tan((FOV / 2) * (Math.PI / 180)) * aspect

  it('keeps the base distance in a wide viewer', () => {
    expect(fitDistance(1.6, 10)).toBe(10)
  })

  it('backs the camera off in a tall, narrow viewer until the planet fits across', () => {
    const d = fitDistance(0.26, 10)
    expect(d).toBeGreaterThan(10)
    expect(halfWidthAt(d, 0.26)).toBeGreaterThanOrEqual(1.8 * 1.3)
  })

  it('never goes closer than the base and tolerates a zero-size viewer', () => {
    expect(fitDistance(0, 10)).toBe(10)
    expect(fitDistance(Number.NaN, 10)).toBe(10)
  })
})

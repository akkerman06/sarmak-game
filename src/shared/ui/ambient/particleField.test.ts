import { describe, expect, it } from 'vitest'
import { createSeededRng } from '@/shared/lib'
import { ParticleField, type ParticleLayer } from './particleField'

const layer: ParticleLayer = {
  kind: 'mote',
  count: 20,
  area: { x: 100, y: 200, width: 300, height: 150 },
  color: '255, 255, 255',
  size: [2, 4],
  speed: [20, 40],
}

describe('ParticleField', () => {
  it('создаёт частицы внутри области слоя', () => {
    const field = new ParticleField([layer], createSeededRng(7))

    expect(field.particles).toHaveLength(20)
    for (const particle of field.particles) {
      expect(particle.x).toBeGreaterThanOrEqual(100)
      expect(particle.x).toBeLessThanOrEqual(400)
      expect(particle.y).toBeGreaterThanOrEqual(200)
      expect(particle.y).toBeLessThanOrEqual(350)
    }
  })

  it('не выпускает фоновые частицы за пределы области', () => {
    const field = new ParticleField([layer], createSeededRng(7))

    for (let frame = 0; frame < 600; frame += 1) field.update(1 / 30)

    for (const particle of field.particles) {
      expect(particle.x).toBeGreaterThanOrEqual(100 - 1)
      expect(particle.x).toBeLessThanOrEqual(400 + 1)
      expect(particle.y).toBeGreaterThanOrEqual(200 - 1)
      expect(particle.y).toBeLessThanOrEqual(350 + 1)
    }
  })

  it('добавляет искры вспышки и убирает их, когда они гаснут', () => {
    const field = new ParticleField([], createSeededRng(3))

    field.burst(500, 500, { count: 12 })
    expect(field.particles).toHaveLength(12)

    for (let frame = 0; frame < 120; frame += 1) field.update(1 / 30)
    expect(field.particles).toHaveLength(0)
  })
})

import React, { useRef, useEffect } from 'react'

const BOID_COUNT = 80
const MAX_SPEED = 2.2
const MAX_FORCE = 0.045
const PERCEPTION_RADIUS = 80
const SEPARATION_RADIUS = 35
const ARROW_SIZE = 6

// Weights
const SEPARATION_W = 1.6
const ALIGNMENT_W = 1.0
const COHESION_W = 1.0

class Boid {
  constructor(w, h) {
    this.x = Math.random() * w
    this.y = Math.random() * h
    const angle = Math.random() * Math.PI * 2
    this.vx = Math.cos(angle) * (MAX_SPEED * 0.5 + Math.random() * MAX_SPEED * 0.5)
    this.vy = Math.sin(angle) * (MAX_SPEED * 0.5 + Math.random() * MAX_SPEED * 0.5)
    this.ax = 0
    this.ay = 0
  }

  edges(w, h) {
    if (this.x > w) this.x = 0
    else if (this.x < 0) this.x = w
    if (this.y > h) this.y = 0
    else if (this.y < 0) this.y = h
  }

  flock(boids) {
    let sepX = 0, sepY = 0, sepCount = 0
    let aliX = 0, aliY = 0, aliCount = 0
    let cohX = 0, cohY = 0, cohCount = 0

    for (let i = 0; i < boids.length; i++) {
      const other = boids[i]
      if (other === this) continue
      const dx = other.x - this.x
      const dy = other.y - this.y
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist < PERCEPTION_RADIUS) {
        aliX += other.vx
        aliY += other.vy
        aliCount++

        cohX += other.x
        cohY += other.y
        cohCount++
      }

      if (dist < SEPARATION_RADIUS && dist > 0) {
        sepX -= dx / dist
        sepY -= dy / dist
        sepCount++
      }
    }

    this.ax = 0
    this.ay = 0

    if (aliCount > 0) {
      aliX /= aliCount
      aliY /= aliCount
      const mag = Math.sqrt(aliX * aliX + aliY * aliY)
      if (mag > 0) {
        aliX = (aliX / mag) * MAX_SPEED - this.vx
        aliY = (aliY / mag) * MAX_SPEED - this.vy
        const fMag = Math.sqrt(aliX * aliX + aliY * aliY)
        if (fMag > MAX_FORCE) {
          aliX = (aliX / fMag) * MAX_FORCE
          aliY = (aliY / fMag) * MAX_FORCE
        }
      }
      this.ax += aliX * ALIGNMENT_W
      this.ay += aliY * ALIGNMENT_W
    }

    if (cohCount > 0) {
      cohX = cohX / cohCount - this.x
      cohY = cohY / cohCount - this.y
      const mag = Math.sqrt(cohX * cohX + cohY * cohY)
      if (mag > 0) {
        cohX = (cohX / mag) * MAX_SPEED - this.vx
        cohY = (cohY / mag) * MAX_SPEED - this.vy
        const fMag = Math.sqrt(cohX * cohX + cohY * cohY)
        if (fMag > MAX_FORCE) {
          cohX = (cohX / fMag) * MAX_FORCE
          cohY = (cohY / fMag) * MAX_FORCE
        }
      }
      this.ax += cohX * COHESION_W
      this.ay += cohY * COHESION_W
    }

    if (sepCount > 0) {
      sepX /= sepCount
      sepY /= sepCount
      const mag = Math.sqrt(sepX * sepX + sepY * sepY)
      if (mag > 0) {
        sepX = (sepX / mag) * MAX_SPEED - this.vx
        sepY = (sepY / mag) * MAX_SPEED - this.vy
        const fMag = Math.sqrt(sepX * sepX + sepY * sepY)
        if (fMag > MAX_FORCE) {
          sepX = (sepX / fMag) * MAX_FORCE
          sepY = (sepY / fMag) * MAX_FORCE
        }
      }
      this.ax += sepX * SEPARATION_W
      this.ay += sepY * SEPARATION_W
    }
  }

  update() {
    this.vx += this.ax
    this.vy += this.ay
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy)
    if (speed > MAX_SPEED) {
      this.vx = (this.vx / speed) * MAX_SPEED
      this.vy = (this.vy / speed) * MAX_SPEED
    }
    this.x += this.vx
    this.y += this.vy
  }

  draw(ctx) {
    const angle = Math.atan2(this.vy, this.vx)
    ctx.save()
    ctx.translate(this.x, this.y)
    ctx.rotate(angle)
    ctx.beginPath()
    ctx.moveTo(ARROW_SIZE, 0)
    ctx.lineTo(-ARROW_SIZE * 0.6, -ARROW_SIZE * 0.45)
    ctx.lineTo(-ARROW_SIZE * 0.3, 0)
    ctx.lineTo(-ARROW_SIZE * 0.6, ARROW_SIZE * 0.45)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }
}

const Boids = () => {
  const canvasRef = useRef(null)
  const boidsRef = useRef([])
  const animRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    const resize = () => {
      const parent = canvas.parentElement
      canvas.width = parent.clientWidth
      canvas.height = parent.clientHeight
    }

    resize()

    boidsRef.current = Array.from({ length: BOID_COUNT }, () =>
      new Boid(canvas.width, canvas.height)
    )

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)'

      const boids = boidsRef.current
      for (let i = 0; i < boids.length; i++) {
        boids[i].flock(boids)
      }
      for (let i = 0; i < boids.length; i++) {
        boids[i].update()
        boids[i].edges(canvas.width, canvas.height)
        boids[i].draw(ctx)
      }

      animRef.current = requestAnimationFrame(loop)
    }

    animRef.current = requestAnimationFrame(loop)

    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  )
}

export default Boids

import React, { useRef, useEffect } from 'react'

const CELL_SIZE = 4
const PHYSICS_MS = 30
const SPAWN_RATE = 6

const EMPTY = 0
const WATER = 1
const WALL = 2

const RAIN_FALLING = [180, 200, 255]
const RAIN_SPARSE = [100, 140, 220]
const RAIN_DENSE = [40, 70, 170]

// Terrain profile: [x_fraction, height_fraction_from_top]
const TERRAIN_POINTS = [
  [0, 0.62], [0.06, 0.58], [0.12, 0.55], [0.18, 0.58],
  [0.22, 0.60], [0.28, 0.60], [0.34, 0.64],
  [0.40, 0.69], [0.48, 0.73], [0.55, 0.70],
  [0.62, 0.64], [0.68, 0.60], [0.74, 0.60],
  [0.80, 0.56], [0.86, 0.53], [0.92, 0.58], [1.0, 0.62],
]

const Rule110Sand = () => {
  const canvasRef = useRef(null)
  const gridRef = useRef(null)
  const animRef = useRef(null)
  const lastPhysicsRef = useRef(0)
  const colsRef = useRef(0)
  const rowsRef = useRef(0)
  const terrainCanvasRef = useRef(null)
  const starsRef = useRef([])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let running = true

    const idx = (x, y) => y * colsRef.current + x

    // ── Terrain generation ──
    const cosInterp = (a, b, t) => {
      const f = (1 - Math.cos(t * Math.PI)) / 2
      return a * (1 - f) + b * f
    }

    const getHeight = (xFrac, rows) => {
      for (let i = 0; i < TERRAIN_POINTS.length - 1; i++) {
        if (xFrac >= TERRAIN_POINTS[i][0] && xFrac <= TERRAIN_POINTS[i + 1][0]) {
          const t = (xFrac - TERRAIN_POINTS[i][0]) /
            (TERRAIN_POINTS[i + 1][0] - TERRAIN_POINTS[i][0])
          return Math.round(cosInterp(TERRAIN_POINTS[i][1], TERRAIN_POINTS[i + 1][1], t) * rows)
        }
      }
      return Math.round(0.62 * rows)
    }

    const buildScene = () => {
      const cols = colsRef.current
      const rows = rowsRef.current
      const grid = gridRef.current

      const offscreen = document.createElement('canvas')
      offscreen.width = canvas.width
      offscreen.height = canvas.height
      const offCtx = offscreen.getContext('2d')

      // Height map
      const heights = new Array(cols)
      for (let gx = 0; gx < cols; gx++) {
        heights[gx] = getHeight(gx / cols, rows)
      }

      // Flatten house areas
      const houseAreas = [
        { start: Math.round(cols * 0.21), end: Math.round(cols * 0.29) },
        { start: Math.round(cols * 0.66), end: Math.round(cols * 0.75) },
      ]
      for (const area of houseAreas) {
        let sum = 0
        for (let x = area.start; x <= area.end; x++) sum += heights[x]
        const avg = Math.round(sum / (area.end - area.start + 1))
        for (let x = area.start; x <= area.end; x++) heights[x] = avg
      }

      // Smooth
      for (let pass = 0; pass < 2; pass++) {
        for (let gx = 1; gx < cols - 1; gx++) {
          heights[gx] = Math.round((heights[gx - 1] + heights[gx] + heights[gx + 1]) / 3)
        }
      }

      // Set terrain cell — marks WALL + draws pixel
      const setCell = (gx, gy, r, g, b) => {
        if (gx < 0 || gx >= cols || gy < 0 || gy >= rows) return
        grid[idx(gx, gy)] = WALL
        offCtx.fillStyle = `rgb(${r},${g},${b})`
        offCtx.fillRect(gx * CELL_SIZE, gy * CELL_SIZE, CELL_SIZE, CELL_SIZE)
      }

      // Draw pixel without marking as wall (permeable to rain)
      const drawCell = (gx, gy, r, g, b) => {
        if (gx < 0 || gx >= cols || gy < 0 || gy >= rows) return
        offCtx.fillStyle = `rgb(${r},${g},${b})`
        offCtx.fillRect(gx * CELL_SIZE, gy * CELL_SIZE, CELL_SIZE, CELL_SIZE)
      }

      // ── Fill ground ──
      for (let gx = 0; gx < cols; gx++) {
        const surfaceY = heights[gx]
        for (let gy = surfaceY; gy < rows; gy++) {
          const depth = gy - surfaceY
          let r, g, b
          if (depth === 0) {
            const v = Math.random()
            if (v < 0.3) { r = 28; g = 100; b = 28 }
            else if (v < 0.7) { r = 34; g = 120; b = 34 }
            else { r = 42; g = 135; b = 42 }
          } else if (depth < 4) {
            const v = Math.random()
            r = 75 + Math.round(v * 15); g = 52 + Math.round(v * 10); b = 28 + Math.round(v * 8)
          } else if (depth < 12) {
            const v = Math.random()
            r = 90 + Math.round(v * 15); g = 62 + Math.round(v * 10); b = 32 + Math.round(v * 8)
          } else {
            const v = Math.round(Math.random() * 15)
            r = 65 + v; g = 65 + v; b = 75 + v
          }
          setCell(gx, gy, r, g, b)
        }
      }

      // Tall grass
      for (let gx = 0; gx < cols; gx++) {
        if (Math.random() < 0.15) {
          const gy = heights[gx] - 1
          if (gy >= 0) {
            const v = Math.random()
            setCell(gx, gy, 30 + Math.round(v * 15), 105 + Math.round(v * 25), 30 + Math.round(v * 10))
          }
        }
      }

      // ── Houses (permeable — rain passes through) ──
      const drawHouse = (hx, width, wallH, roofH, hasChimney) => {
        const groundY = heights[hx + Math.floor(width / 2)]

        // Walls
        for (let y = 0; y < wallH; y++) {
          for (let x = 0; x < width; x++) {
            const br = ((x + y) % 5 === 0) ? -18 : ((x * 3 + y * 7) % 11 === 0) ? -10 : 0
            drawCell(hx + x, groundY - y - 1, 165 + br, 125 + br, 85 + br)
          }
        }

        // Roof
        for (let y = 0; y < roofH; y++) {
          const frac = y / roofH
          const halfSpan = Math.round((width / 2 + 2) * (1 - frac))
          const cx = hx + Math.floor(width / 2)
          for (let dx = -halfSpan; dx <= halfSpan; dx++) {
            const dark = y % 2 === 0 ? 0 : -14
            drawCell(cx + dx, groundY - wallH - y - 1, 140 + dark, 60 + dark, 18 + dark)
          }
        }

        // Windows (warm glow)
        const winY = groundY - wallH + 3
        const winSize = 3
        for (let wy = 0; wy < winSize; wy++) {
          for (let wx = 0; wx < winSize; wx++) {
            const edge = (wx === 0 || wx === winSize - 1 || wy === 0 || wy === winSize - 1)
            const r = edge ? 220 : 255, g = edge ? 190 : 220, b = edge ? 80 : 100
            drawCell(hx + 3 + wx, winY + wy, r, g, b)
            drawCell(hx + width - 6 + wx, winY + wy, r, g, b)
          }
        }

        // Door
        const doorW = 3, doorH = 5
        const doorX = hx + Math.floor((width - doorW) / 2)
        for (let dy = 0; dy < doorH; dy++)
          for (let dx = 0; dx < doorW; dx++)
            drawCell(doorX + dx, groundY - dy - 1, 85, 55, 28)

        // Chimney
        if (hasChimney) {
          const chimX = hx + width - 4
          const chimBase = groundY - wallH - Math.floor(roofH * 0.45)
          for (let cy = 0; cy < 5; cy++) {
            drawCell(chimX, chimBase - cy, 120, 80, 50)
            drawCell(chimX + 1, chimBase - cy, 108, 70, 42)
          }
        }
      }

      drawHouse(Math.round(cols * 0.22), 20, 12, 8, true)
      drawHouse(Math.round(cols * 0.67), 24, 14, 9, true)

      // ── Trees (permeable — rain passes through) ──
      const drawTree = (tx, trunkW, trunkH, canopyR) => {
        const groundY = heights[Math.min(tx + Math.floor(trunkW / 2), cols - 1)]

        for (let y = 0; y < trunkH; y++)
          for (let x = 0; x < trunkW; x++) {
            const dark = y % 2 === 0 ? 0 : -12
            drawCell(tx + x, groundY - y - 1, 90 + dark, 58 + dark, 28 + dark)
          }

        const cx = tx + Math.floor(trunkW / 2)
        const cy = groundY - trunkH - canopyR + 2
        for (let dy = -canopyR; dy <= canopyR; dy++) {
          for (let dx = -canopyR - 1; dx <= canopyR + 1; dx++) {
            if (dx * dx + dy * dy <= canopyR * canopyR + canopyR * 2) {
              const v = Math.random()
              let r, g, b
              if (dy > canopyR * 0.3) {
                r = 16; g = 65 + Math.round(v * 12); b = 16
              } else if (v < 0.3) {
                r = 22; g = 85 + Math.round(v * 20); b = 22
              } else if (v < 0.7) {
                r = 32; g = 108 + Math.round(v * 15); b = 32
              } else {
                r = 42; g = 130 + Math.round(v * 12); b = 42
              }
              drawCell(cx + dx, cy + dy, r, g, b)
            }
          }
        }
      }

      drawTree(Math.round(cols * 0.07), 2, 8, 6)
      drawTree(Math.round(cols * 0.14), 3, 11, 7)
      drawTree(Math.round(cols * 0.37), 2, 7, 5)
      drawTree(Math.round(cols * 0.78), 3, 12, 8)
      drawTree(Math.round(cols * 0.84), 2, 9, 6)
      drawTree(Math.round(cols * 0.91), 2, 7, 5)

      terrainCanvasRef.current = offscreen

      // ── Stars ──
      const stars = []
      for (let i = 0; i < 130; i++) {
        const gx = Math.floor(Math.random() * cols)
        const maxY = Math.max(2, heights[gx] - 4)
        const gy = Math.floor(Math.random() * maxY)
        stars.push({
          x: gx * CELL_SIZE + Math.random() * CELL_SIZE,
          y: gy * CELL_SIZE + Math.random() * CELL_SIZE,
          size: Math.random() < 0.25 ? 2 : 1,
          brightness: 0.5 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
        })
      }
      starsRef.current = stars
    }

    // ── Init ──
    const resize = () => {
      const parent = canvas.parentElement
      canvas.width = parent.clientWidth
      canvas.height = parent.clientHeight
      colsRef.current = Math.ceil(canvas.width / CELL_SIZE)
      rowsRef.current = Math.ceil(canvas.height / CELL_SIZE)
      gridRef.current = new Uint8Array(colsRef.current * rowsRef.current)
      buildScene()
    }

    resize()

    // ── Physics ──
    const inBounds = (x, y) =>
      x >= 0 && x < colsRef.current && y >= 0 && y < rowsRef.current

    const isSolid = (x, y) => {
      if (!inBounds(x, y)) return true
      return gridRef.current[idx(x, y)] === WALL
    }

    const isEmpty = (x, y) =>
      inBounds(x, y) && gridRef.current[idx(x, y)] === EMPTY

    const isWater = (x, y) =>
      inBounds(x, y) && gridRef.current[idx(x, y)] === WATER

    const swap = (x1, y1, x2, y2) => {
      const grid = gridRef.current
      const a = idx(x1, y1)
      const b = idx(x2, y2)
      const tmp = grid[a]
      grid[a] = grid[b]
      grid[b] = tmp
    }

    const stepPhysics = () => {
      const cols = colsRef.current
      const rows = rowsRef.current
      const grid = gridRef.current

      // Spawn rain
      for (let i = 0; i < SPAWN_RATE; i++) {
        const x = Math.floor(Math.random() * cols)
        if (grid[idx(x, 0)] === EMPTY) grid[idx(x, 0)] = WATER
      }

      for (let y = rows - 2; y >= 0; y--) {
        const leftToRight = y % 2 === 0
        for (let i = 0; i < cols; i++) {
          const x = leftToRight ? i : cols - 1 - i
          if (grid[idx(x, y)] !== WATER) continue

          if (isEmpty(x, y + 1)) {
            swap(x, y, x, y + 1)
          } else if (isSolid(x, y + 1)) {
            // On solid — try diagonal slide off slopes
            const dir = Math.random() < 0.5 ? -1 : 1
            if (isEmpty(x + dir, y) && isEmpty(x + dir, y + 1)) {
              swap(x, y, x + dir, y + 1)
            } else if (isEmpty(x - dir, y) && isEmpty(x - dir, y + 1)) {
              swap(x, y, x - dir, y + 1)
            } else {
              // Sideways spread
              let moved = false
              for (let dist = 1; dist <= 3; dist++) {
                const nx = x + dir * dist
                if (isSolid(nx, y)) break
                if (isEmpty(nx, y)) { swap(x, y, nx, y); moved = true; break }
                if (!isWater(nx, y)) break
              }
              if (!moved) {
                for (let dist = 1; dist <= 3; dist++) {
                  const nx = x - dir * dist
                  if (isSolid(nx, y)) break
                  if (isEmpty(nx, y)) { swap(x, y, nx, y); break }
                  if (!isWater(nx, y)) break
                }
              }
            }
          } else if (!isSolid(x, y + 1) && (isEmpty(x - 1, y + 1) || isEmpty(x + 1, y + 1))) {
            const dir = Math.random() < 0.5 ? -1 : 1
            if (isEmpty(x + dir, y + 1)) swap(x, y, x + dir, y + 1)
            else if (isEmpty(x - dir, y + 1)) swap(x, y, x - dir, y + 1)
          } else {
            const dir = Math.random() < 0.5 ? -1 : 1
            let moved = false
            for (let dist = 1; dist <= 3; dist++) {
              const nx = x + dir * dist
              if (isSolid(nx, y)) break
              if (isEmpty(nx, y)) { swap(x, y, nx, y); moved = true; break }
              if (!isWater(nx, y)) break
            }
            if (!moved) {
              for (let dist = 1; dist <= 3; dist++) {
                const nx = x - dir * dist
                if (isSolid(nx, y)) break
                if (isEmpty(nx, y)) { swap(x, y, nx, y); break }
                if (!isWater(nx, y)) break
              }
            }
          }
        }
      }

      // Drain water at edges so it doesn't pile up
      for (let y = 0; y < rows; y++) {
        const l = idx(0, y)
        const r = idx(cols - 1, y)
        if (grid[l] === WATER) grid[l] = EMPTY
        if (grid[r] === WATER) grid[r] = EMPTY
      }
      const bottomStart = (rows - 1) * cols
      for (let x = 0; x < cols; x++) {
        if (grid[bottomStart + x] === WATER) grid[bottomStart + x] = EMPTY
      }
    }

    // ── Draw ──
    const draw = (timestamp) => {
      const cols = colsRef.current
      const rows = rowsRef.current
      const grid = gridRef.current

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height)
      skyGrad.addColorStop(0, 'rgb(6, 6, 24)')
      skyGrad.addColorStop(0.5, 'rgb(12, 14, 38)')
      skyGrad.addColorStop(1, 'rgb(16, 20, 48)')
      ctx.fillStyle = skyGrad
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Stars
      const t = timestamp || 0
      for (const star of starsRef.current) {
        const twinkle = star.brightness * (0.55 + 0.45 * Math.sin(t * 0.0018 + star.phase))
        ctx.fillStyle = `rgba(255, 255, 230, ${Math.max(0.08, twinkle)})`
        ctx.fillRect(star.x, star.y, star.size, star.size)
      }

      // Terrain
      if (terrainCanvasRef.current) {
        ctx.drawImage(terrainCanvasRef.current, 0, 0)
      }

      // Rain / water
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (grid[idx(x, y)] !== WATER) continue

          const belowSolid = y >= rows - 1 || isSolid(x, y + 1) || isWater(x, y + 1)
          let r, g, b, alpha

          if (!belowSolid) {
            ;[r, g, b] = RAIN_FALLING
            alpha = 0.22
          } else {
            let density = 0
            for (let dy = -3; dy <= 3; dy++) {
              for (let dx = -3; dx <= 3; dx++) {
                if (dx === 0 && dy === 0) continue
                const nx = x + dx, ny = y + dy
                if (inBounds(nx, ny) && grid[idx(nx, ny)] === WATER) density++
              }
            }
            const dt = Math.min(1, density / 28)
            r = Math.round(RAIN_SPARSE[0] + dt * (RAIN_DENSE[0] - RAIN_SPARSE[0]))
            g = Math.round(RAIN_SPARSE[1] + dt * (RAIN_DENSE[1] - RAIN_SPARSE[1]))
            b = Math.round(RAIN_SPARSE[2] + dt * (RAIN_DENSE[2] - RAIN_SPARSE[2]))
            alpha = 0.25 + 0.4 * dt
          }

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`
          ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1)
        }
      }
    }

    // ── Main loop ──
    const loop = (timestamp) => {
      if (!running) return

      if (timestamp - lastPhysicsRef.current >= PHYSICS_MS) {
        stepPhysics()
        draw(timestamp)
        lastPhysicsRef.current = timestamp
      }

      animRef.current = requestAnimationFrame(loop)
    }

    animRef.current = requestAnimationFrame(loop)

    window.addEventListener('resize', resize)
    return () => {
      running = false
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

export default Rule110Sand

import React, { useRef, useEffect } from 'react'

const CELL_SIZE = 4
const TICK_MS = 30
const SPAWN_RATE = 12
const EMPTY = 0
const SAND = 1
const WATER = 2
const WALL = 3

const COLORS = {
  [SAND]: [99, 102, 241],
  [WATER]: [34, 211, 238],
}

// Polygon shapes as percentage-based vertices [x%, y%]
const SHAPES = {
  hexagon:  [[12, 0], [88, 0], [100, 50], [88, 100], [12, 100], [0, 50]],
  chevron:  [[0, 0], [80, 0], [100, 50], [80, 100], [0, 100], [12, 50]],
  shield:   [[0, 0], [100, 0], [100, 60], [50, 100], [0, 60]],
  slant:    [[10, 0], [100, 0], [90, 100], [0, 100]],
  trapezoid:[[15, 0], [85, 0], [100, 100], [0, 100]],
}

// Point-in-polygon via ray casting
const pointInPoly = (px, py, verts) => {
  let inside = false
  for (let i = 0, j = verts.length - 1; i < verts.length; j = i++) {
    const xi = verts[i][0], yi = verts[i][1]
    const xj = verts[j][0], yj = verts[j][1]
    if ((yi > py) !== (yj > py) &&
        px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
      inside = !inside
    }
  }
  return inside
}

const FallingSand = ({ obstacleSelector }) => {
  const canvasRef = useRef(null)
  const gridRef = useRef(null)
  const animRef = useRef(null)
  const lastTickRef = useRef(0)
  const colsRef = useRef(0)
  const rowsRef = useRef(0)
  const wallsRef = useRef(new Set())

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let running = true

    const idx = (x, y) => y * colsRef.current + x

    const resize = () => {
      const parent = canvas.parentElement
      canvas.width = parent.clientWidth
      canvas.height = parent.clientHeight
      colsRef.current = Math.ceil(canvas.width / CELL_SIZE)
      rowsRef.current = Math.ceil(canvas.height / CELL_SIZE)
      gridRef.current = new Uint8Array(colsRef.current * rowsRef.current)
      wallsRef.current = new Set()
      syncWalls()
    }

    const syncWalls = () => {
      if (!obstacleSelector) return
      const cols = colsRef.current
      const rows = rowsRef.current
      const grid = gridRef.current
      const oldWalls = wallsRef.current
      const newWalls = new Set()

      for (const i of oldWalls) {
        if (grid[i] === WALL) grid[i] = EMPTY
      }

      const sectionRect = canvas.parentElement.getBoundingClientRect()
      const elements = canvas.parentElement.querySelectorAll(obstacleSelector)

      elements.forEach((el) => {
        const rect = el.getBoundingClientRect()
        const shapeName = el.dataset.shape || 'hexagon'
        const shapeVerts = SHAPES[shapeName] || SHAPES.hexagon

        const left = rect.left - sectionRect.left
        const top = rect.top - sectionRect.top
        const w = rect.width
        const h = rect.height

        // Convert percentage verts to pixel coords
        const pixelVerts = shapeVerts.map(([px, py]) => [
          left + (px / 100) * w,
          top + (py / 100) * h,
        ])

        // Grid bounds for this element
        const gx1 = Math.max(0, Math.floor(left / CELL_SIZE))
        const gy1 = Math.max(0, Math.floor(top / CELL_SIZE))
        const gx2 = Math.min(cols - 1, Math.ceil((left + w) / CELL_SIZE))
        const gy2 = Math.min(rows - 1, Math.ceil((top + h) / CELL_SIZE))

        for (let gy = gy1; gy <= gy2; gy++) {
          for (let gx = gx1; gx <= gx2; gx++) {
            const cx = gx * CELL_SIZE + CELL_SIZE * 0.5
            const cy = gy * CELL_SIZE + CELL_SIZE * 0.5
            if (pointInPoly(cx, cy, pixelVerts)) {
              const i = idx(gx, gy)
              grid[i] = WALL
              newWalls.add(i)
            }
          }
        }
      })

      wallsRef.current = newWalls
    }

    resize()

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

    let wallSyncCounter = 0

    const step = () => {
      const cols = colsRef.current
      const rows = rowsRef.current
      const grid = gridRef.current

      wallSyncCounter++
      if (wallSyncCounter % 30 === 0) {
        syncWalls()
      }

      for (let i = 0; i < SPAWN_RATE; i++) {
        const x = Math.floor(Math.random() * cols)
        if (grid[idx(x, 0)] === EMPTY) {
          grid[idx(x, 0)] = Math.random() < 0.4 ? SAND : WATER
        }
      }

      for (let y = rows - 2; y >= 0; y--) {
        const leftToRight = y % 2 === 0
        for (let i = 0; i < cols; i++) {
          const x = leftToRight ? i : cols - 1 - i
          const cell = grid[idx(x, y)]
          if (cell === EMPTY || cell === WALL) continue

          if (cell === SAND) {
            if (isEmpty(x, y + 1)) {
              swap(x, y, x, y + 1)
            } else if (isWater(x, y + 1)) {
              swap(x, y, x, y + 1)
            } else if (!isSolid(x, y + 1)) {
              const dir = Math.random() < 0.5 ? -1 : 1
              if (isEmpty(x + dir, y + 1) || isWater(x + dir, y + 1)) {
                swap(x, y, x + dir, y + 1)
              } else if (isEmpty(x - dir, y + 1) || isWater(x - dir, y + 1)) {
                swap(x, y, x - dir, y + 1)
              }
            } else {
              const dir = Math.random() < 0.5 ? -1 : 1
              if (!isSolid(x + dir, y) && isEmpty(x + dir, y + 1)) {
                swap(x, y, x + dir, y + 1)
              } else if (!isSolid(x - dir, y) && isEmpty(x - dir, y + 1)) {
                swap(x, y, x - dir, y + 1)
              }
            }
          }

          if (cell === WATER) {
            if (isEmpty(x, y + 1)) {
              swap(x, y, x, y + 1)
            } else if (!isSolid(x, y + 1) && (isEmpty(x - 1, y + 1) || isEmpty(x + 1, y + 1))) {
              const dir = Math.random() < 0.5 ? -1 : 1
              if (isEmpty(x + dir, y + 1)) {
                swap(x, y, x + dir, y + 1)
              } else if (isEmpty(x - dir, y + 1)) {
                swap(x, y, x - dir, y + 1)
              }
            } else {
              const dir = Math.random() < 0.5 ? -1 : 1
              let moved = false
              for (let dist = 1; dist <= 4; dist++) {
                const nx = x + dir * dist
                if (isSolid(nx, y)) break
                if (isEmpty(nx, y)) {
                  swap(x, y, nx, y)
                  moved = true
                  break
                }
                if (!isWater(nx, y)) break
              }
              if (!moved) {
                for (let dist = 1; dist <= 4; dist++) {
                  const nx = x - dir * dist
                  if (isSolid(nx, y)) break
                  if (isEmpty(nx, y)) {
                    swap(x, y, nx, y)
                    break
                  }
                  if (!isWater(nx, y)) break
                }
              }
            }
          }
        }
      }

      const bottomStart = (rows - 1) * cols
      for (let x = 0; x < cols; x++) {
        if (grid[bottomStart + x] !== WALL) {
          grid[bottomStart + x] = EMPTY
        }
      }
    }

    const draw = () => {
      const cols = colsRef.current
      const rows = rowsRef.current
      const grid = gridRef.current

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const cell = grid[idx(x, y)]
          if (cell === EMPTY || cell === WALL) continue
          const [r, g, b] = COLORS[cell]
          const alpha = cell === SAND ? 0.22 : 0.16
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`
          ctx.fillRect(
            x * CELL_SIZE,
            y * CELL_SIZE,
            CELL_SIZE - 1,
            CELL_SIZE - 1
          )
        }
      }
    }

    const loop = (timestamp) => {
      if (!running) return
      if (timestamp - lastTickRef.current >= TICK_MS) {
        step()
        draw()
        lastTickRef.current = timestamp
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
  }, [obstacleSelector])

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

export default FallingSand

import React, { useRef, useEffect } from 'react'

const CELL_SIZE = 6
const TICK_MS = 180

const CellularAutomata = () => {
  const canvasRef = useRef(null)
  const gridRef = useRef(null)
  const animRef = useRef(null)
  const lastTickRef = useRef(0)
  const colsRef = useRef(0)
  const rowsRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let running = true

    const initGrid = (cols, rows) => {
      const grid = new Uint8Array(cols * rows)
      for (let i = 0; i < grid.length; i++) {
        grid[i] = Math.random() < 0.3 ? 1 : 0
      }
      return grid
    }

    const resize = () => {
      const parent = canvas.parentElement
      canvas.width = parent.clientWidth
      canvas.height = parent.clientHeight
      colsRef.current = Math.ceil(canvas.width / CELL_SIZE)
      rowsRef.current = Math.ceil(canvas.height / CELL_SIZE)
      gridRef.current = initGrid(colsRef.current, rowsRef.current)
    }

    resize()

    const step = () => {
      const cols = colsRef.current
      const rows = rowsRef.current
      const grid = gridRef.current
      const next = new Uint8Array(cols * rows)

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          let neighbors = 0
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue
              const nx = (x + dx + cols) % cols
              const ny = (y + dy + rows) % rows
              neighbors += grid[ny * cols + nx]
            }
          }
          const idx = y * cols + x
          const alive = grid[idx]
          if (alive) {
            next[idx] = (neighbors === 2 || neighbors === 3) ? 1 : 0
          } else {
            next[idx] = neighbors === 3 ? 1 : 0
          }
        }
      }

      gridRef.current = next
    }

    const draw = () => {
      const cols = colsRef.current
      const rows = rowsRef.current
      const grid = gridRef.current

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (grid[y * cols + x]) {
            ctx.fillStyle = (x + y) % 3 === 0
              ? 'rgba(99, 102, 241, 0.08)'
              : 'rgba(34, 211, 238, 0.05)'
            ctx.fillRect(
              x * CELL_SIZE,
              y * CELL_SIZE,
              CELL_SIZE - 1,
              CELL_SIZE - 1
            )
          }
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

    draw()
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

export default CellularAutomata

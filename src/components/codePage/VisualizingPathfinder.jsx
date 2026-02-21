import React, { useRef, useEffect, useCallback } from 'react'
import { dijkstra, getNodesInShortestPathOrder } from '../algorithms/dijkstra'

const COLS = 50
const ROWS = 20
const CELL = 25
const GAP = 1
const START = { row: 10, col: 15 }
const FINISH = { row: 10, col: 35 }
const CA_TICK_MS = 150

// Brian's Brain states
const BB_OFF = 0
const BB_ON = 1
const BB_DYING = 2

const COLORS = {
  bg: '#24243a',
  outline: 'rgba(99, 102, 241, 0.15)',
  start: '#22c55e',
  finish: '#ef4444',
  wall: 'rgba(148, 17, 75, 0.8)',
  visited: 'rgba(34, 211, 238, 0.4)',
  path: 'rgb(255, 254, 106)',
  pathFlash: 'rgba(255, 254, 106, 0.8)',
  bbOn: 'rgba(99, 102, 241, 0.55)',
  bbDying: 'rgba(34, 211, 238, 0.18)',
}

const createNode = (row, col) => ({
  row, col,
  isStart: row === START.row && col === START.col,
  isFinish: row === FINISH.row && col === FINISH.col,
  isWall: false,
  isVisited: false,
  distance: Infinity,
  previousNode: null,
})

const buildGrid = () => {
  const grid = []
  for (let r = 0; r < ROWS; r++) {
    const row = []
    for (let c = 0; c < COLS; c++) row.push(createNode(r, c))
    grid.push(row)
  }
  return grid
}

const seedCA = () => {
  const ca = new Uint8Array(ROWS * COLS)
  for (let i = 0; i < ca.length; i++) {
    ca[i] = Math.random() < 0.08 ? BB_ON : BB_OFF
  }
  return ca
}

const VisualizingPathfinder = () => {
  const canvasRef = useRef(null)
  const gridRef = useRef(buildGrid())
  const animRef = useRef(null)
  const mouseDownRef = useRef(false)
  const runningRef = useRef(false)

  // Dijkstra animation state
  const effectsRef = useRef([])
  const visitedSetRef = useRef(new Set())
  const pathSetRef = useRef(new Set())
  const queueRef = useRef([])
  const frameRef = useRef(0)

  // Brian's Brain CA state
  const caGridRef = useRef(seedCA())
  const lastCATickRef = useRef(0)

  const cellX = (col) => col * (CELL + GAP)
  const cellY = (row) => row * (CELL + GAP)

  const stepCA = useCallback(() => {
    const ca = caGridRef.current
    const next = new Uint8Array(ROWS * COLS)
    const grid = gridRef.current
    const visited = visitedSetRef.current
    const path = pathSetRef.current

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c
        const node = grid[r][c]
        const key = `${r}-${c}`

        // Skip special cells
        if (node.isWall || node.isStart || node.isFinish || visited.has(key) || path.has(key)) {
          next[i] = BB_OFF
          continue
        }

        const state = ca[i]
        if (state === BB_ON) {
          next[i] = BB_DYING
        } else if (state === BB_DYING) {
          next[i] = BB_OFF
        } else {
          let onCount = 0
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (dr === 0 && dc === 0) continue
              const nr = r + dr, nc = c + dc
              if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
                if (ca[nr * COLS + nc] === BB_ON) onCount++
              }
            }
          }
          next[i] = onCount === 2 ? BB_ON : BB_OFF
        }
      }
    }

    caGridRef.current = next
  }, [])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const grid = gridRef.current
    const ca = caGridRef.current

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const node = grid[r][c]
        const x = cellX(c)
        const y = cellY(r)
        const key = `${r}-${c}`
        const caState = ca[r * COLS + c]

        // Base cell color
        if (node.isStart) {
          ctx.fillStyle = COLORS.start
        } else if (node.isFinish) {
          ctx.fillStyle = COLORS.finish
        } else if (node.isWall) {
          ctx.fillStyle = COLORS.wall
        } else if (pathSetRef.current.has(key)) {
          ctx.fillStyle = COLORS.path
        } else if (visitedSetRef.current.has(key)) {
          ctx.fillStyle = COLORS.visited
        } else if (caState === BB_ON) {
          ctx.fillStyle = COLORS.bbOn
        } else if (caState === BB_DYING) {
          ctx.fillStyle = COLORS.bbDying
        } else {
          ctx.fillStyle = COLORS.bg
        }

        ctx.fillRect(x, y, CELL, CELL)

        // Outline
        ctx.strokeStyle = COLORS.outline
        ctx.lineWidth = 1
        ctx.strokeRect(x + 0.5, y + 0.5, CELL - 1, CELL - 1)
      }
    }

    // Animated effects on top
    const effects = effectsRef.current
    for (const fx of effects) {
      const x = cellX(fx.col)
      const y = cellY(fx.row)
      const t = fx.t

      if (fx.type === 'visited') {
        const scale = 0.3 + 0.7 * Math.min(1, t * 2)
        const size = CELL * scale
        const offset = (CELL - size) / 2
        const flash = t < 0.5 ? 1 - t * 2 : 0
        const r1 = Math.round(99 * flash + 34 * (1 - flash))
        const g1 = Math.round(102 * flash + 211 * (1 - flash))
        const b1 = Math.round(241 * flash + 238 * (1 - flash))
        const alpha = 0.75 - 0.35 * t
        ctx.fillStyle = `rgba(${r1}, ${g1}, ${b1}, ${alpha})`
        ctx.beginPath()
        const radius = (size / 2) * (1 - t * 0.8)
        ctx.roundRect(x + offset, y + offset, size, size, radius)
        ctx.fill()
      } else if (fx.type === 'path') {
        const scale = 0.6 + 0.6 * Math.sin(t * Math.PI)
        const clamped = Math.min(scale, 1)
        const size = CELL * clamped
        const offset = (CELL - size) / 2
        ctx.fillStyle = COLORS.pathFlash
        ctx.fillRect(x + offset, y + offset, size, size)
      }
    }
  }, [])

  // Single persistent animation loop
  const mainLoop = useCallback((timestamp) => {
    // CA tick (only when Dijkstra is not running)
    if (!runningRef.current && timestamp - lastCATickRef.current >= CA_TICK_MS) {
      stepCA()
      lastCATickRef.current = timestamp
    }

    // Process Dijkstra queue
    if (runningRef.current) {
      const queue = queueRef.current
      while (queue.length > 0 && queue[0].frameDelay <= frameRef.current) {
        const item = queue.shift()
        effectsRef.current.push({ row: item.row, col: item.col, type: item.type, t: 0 })
      }
      frameRef.current++

      // Advance effects
      for (let i = effectsRef.current.length - 1; i >= 0; i--) {
        const fx = effectsRef.current[i]
        fx.t += fx.type === 'visited' ? 0.035 : 0.025
        if (fx.t >= 1) {
          const key = `${fx.row}-${fx.col}`
          if (fx.type === 'visited') visitedSetRef.current.add(key)
          else pathSetRef.current.add(key)
          effectsRef.current.splice(i, 1)
        }
      }

      if (queue.length === 0 && effectsRef.current.length === 0) {
        runningRef.current = false
      }
    }

    draw()
    animRef.current = requestAnimationFrame(mainLoop)
  }, [draw, stepCA])

  const startAnimation = useCallback(() => {
    if (runningRef.current) return
    runningRef.current = true
    effectsRef.current = []
    visitedSetRef.current = new Set()
    pathSetRef.current = new Set()
    frameRef.current = 0

    // Reset grid node state (keep walls)
    const grid = gridRef.current
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        grid[r][c].isVisited = false
        grid[r][c].distance = Infinity
        grid[r][c].previousNode = null
      }
    }

    const startNode = grid[START.row][START.col]
    const finishNode = grid[FINISH.row][FINISH.col]
    const visited = dijkstra(grid, startNode, finishNode)
    const path = getNodesInShortestPathOrder(finishNode)

    const VISIT_STAGGER = 2
    const visitQueue = visited.map((node, i) => ({
      row: node.row, col: node.col, type: 'visited', frameDelay: i * VISIT_STAGGER,
    }))

    const pathStart = visited.length * VISIT_STAGGER + 10
    const pathQueue = path.map((node, i) => ({
      row: node.row, col: node.col, type: 'path', frameDelay: pathStart + i * 8,
    }))

    queueRef.current = [...visitQueue, ...pathQueue]
  }, [])

  const clearGrid = useCallback(() => {
    runningRef.current = false
    effectsRef.current = []
    visitedSetRef.current = new Set()
    pathSetRef.current = new Set()
    queueRef.current = []
    frameRef.current = 0

    const grid = gridRef.current
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        grid[r][c].isWall = false
        grid[r][c].isVisited = false
        grid[r][c].distance = Infinity
        grid[r][c].previousNode = null
      }
    }

    caGridRef.current = seedCA()
  }, [])

  // Mouse interaction
  const getCell = useCallback((e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const col = Math.floor(x / (CELL + GAP))
    const row = Math.floor(y / (CELL + GAP))
    if (row >= 0 && row < ROWS && col >= 0 && col < COLS) return { row, col }
    return null
  }, [])

  const toggleWall = useCallback((row, col) => {
    if (runningRef.current) return
    const node = gridRef.current[row][col]
    if (node.isStart || node.isFinish) return
    node.isWall = !node.isWall
  }, [])

  const onMouseDown = useCallback((e) => {
    const cell = getCell(e)
    if (!cell) return
    mouseDownRef.current = true
    toggleWall(cell.row, cell.col)
  }, [getCell, toggleWall])

  const onMouseMove = useCallback((e) => {
    if (!mouseDownRef.current) return
    const cell = getCell(e)
    if (!cell) return
    const node = gridRef.current[cell.row][cell.col]
    if (!node.isWall && !node.isStart && !node.isFinish && !runningRef.current) {
      node.isWall = true
    }
  }, [getCell])

  const onMouseUp = useCallback(() => {
    mouseDownRef.current = false
  }, [])

  useEffect(() => {
    animRef.current = requestAnimationFrame(mainLoop)
    window.addEventListener('mouseup', onMouseUp)
    return () => {
      window.removeEventListener('mouseup', onMouseUp)
      if (animRef.current) cancelAnimationFrame(animRef.current)
    }
  }, [mainLoop, onMouseUp])

  const width = COLS * (CELL + GAP) - GAP
  const height = ROWS * (CELL + GAP) - GAP

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <button className="demo-btn" onClick={startAnimation}>Start</button>
        <button className="demo-btn" onClick={clearGrid}>Clear</button>
      </div>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        style={{
          cursor: 'crosshair',
          borderRadius: '8px',
          display: 'block',
        }}
      />
    </div>
  )
}

export default VisualizingPathfinder

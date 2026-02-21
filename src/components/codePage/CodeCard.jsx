import React, { useState, useEffect } from 'react'
import VisualizingPathfinder from './VisualizingPathfinder'
import './styles/Cards.css'

const CodeCard = () => {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <div className="code-card-wrapper">
        <div className="code-card">
          <h2>Dijkstra's Algorithm</h2>
          <p>
            Each square represents a vertex or node in a graph.
            Dijkstra's algorithm finds the shortest path to each of
            these nodes from the starting node. The green square represents the starting node,
            the red represents the ending node. Click and drag to draw walls, then
            watch the algorithm find the shortest path.
          </p>
          <button className="demo-btn" onClick={() => setOpen(true)}>
            Visualize
          </button>
        </div>
      </div>

      {open && (
        <div className="modal-overlay" onClick={() => setOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Dijkstra's Algorithm</h2>
              <button className="modal-close" onClick={() => setOpen(false)}>
                &times;
              </button>
            </div>
            <p className="modal-instruction">Click and drag to draw walls, then press Start</p>
            <VisualizingPathfinder />
          </div>
        </div>
      )}
    </>
  )
}

export default CodeCard

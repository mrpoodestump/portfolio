import React from 'react'
import CodeCard from './codePage/CodeCard'
import MergeSortContainer from './codePage/mergeSort/MergeSortContainer'

const DemoSection = () => {
  return (
    <section id="demos" className="section fade-section">
      <p className="section-subtitle">Interactive</p>
      <h2 className="section-title">Algorithm Demos</h2>
      <p className="demo__intro">
        Hands-on visualizations of classic algorithms. Draw walls and watch Dijkstra find the shortest path,
        or see how merge sort and quick sort compare in real time.
      </p>

      <div className="demo__grid">
        <CodeCard />
        <MergeSortContainer />
      </div>

      <style>{`
        .demo__intro {
          color: var(--color-text-muted);
          max-width: 600px;
          margin-bottom: 2.5rem;
        }
        .demo__grid {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }
      `}</style>
    </section>
  )
}

export default DemoSection

import React from 'react'
import Rule110Sand from './Rule110Sand'

const SkillsSection = () => {
  return (
    <section id="skills" className="fade-section skills-section">
      <Rule110Sand />

      <style>{`
        .skills-section {
          position: relative;
          overflow: hidden;
          width: 100%;
          min-height: 90vh;
        }
      `}</style>
    </section>
  )
}

export default SkillsSection

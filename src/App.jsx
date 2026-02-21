import React, { useEffect } from 'react'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import ProjectShowcase from './components/ProjectShowcase'
import DemoSection from './components/DemoSection'
import SkillsSection from './components/SkillsSection'
import AboutSection from './components/AboutSection'
import Footer from './components/Footer'
import './App.css'

const App = () => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
          }
        })
      },
      { threshold: 0.1 }
    )

    document.querySelectorAll('.fade-section').forEach((el) => {
      observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  return (
    <div className="app">
      <Navbar />
      <main>
        <HeroSection />
        <ProjectShowcase />
        <DemoSection />
        <SkillsSection />
        <AboutSection />
      </main>
      <Footer />
    </div>
  )
}

export default App

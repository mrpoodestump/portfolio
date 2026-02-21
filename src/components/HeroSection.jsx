import React from 'react'
import Boids from './Boids'
import profilePic from '../assets/profile_pic.jpg'

const HeroSection = () => {
  return (
    <section id="hero" className="hero">
      <Boids />
      <div className="hero__gradient" aria-hidden="true">
        <div className="hero__blob hero__blob--1" />
        <div className="hero__blob hero__blob--2" />
        <div className="hero__blob hero__blob--3" />
        <div className="hero__blob hero__blob--4" />
      </div>

      <div className="hero__content">
        <div className="hero__layout">
          <div className="hero__text">
            <p className="hero__greeting">Hi, I'm</p>
            <h1 className="hero__name">Wesley Swedenburg</h1>
            <h2 className="hero__title">Software Engineer</h2>
            <p className="hero__tagline">
              Building accessible mobile experiences with React Native, Rust, and native platforms.
              Currently the sole engineer on Bookshare Mobile Reader.
            </p>
            <div className="hero__cta">
              <a href="#project" className="hero__btn hero__btn--primary">View My Work</a>
              <a href="mailto:wesleyswedenburg@gmail.com" className="hero__btn hero__btn--secondary">Get In Touch</a>
            </div>
          </div>
          <div className="hero__photo-wrapper">
            <img src={profilePic} alt="Wesley Swedenburg" className="hero__photo" />
          </div>
        </div>
      </div>

      <style>{`
        .hero {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 6rem 1.5rem 4rem;
          position: relative;
          overflow: hidden;
        }

        /* Animated gradient background */
        .hero__gradient {
          position: absolute;
          inset: -50%;
          width: 200%;
          height: 200%;
          pointer-events: none;
          filter: blur(80px);
          opacity: 0.6;
        }

        .hero__blob {
          position: absolute;
          border-radius: 50%;
        }

        .hero__blob--1 {
          width: 45%;
          height: 45%;
          top: 20%;
          left: 10%;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.25) 0%, transparent 70%);
          animation: sway1 12s ease-in-out infinite;
        }

        .hero__blob--2 {
          width: 40%;
          height: 40%;
          top: 30%;
          right: 10%;
          background: radial-gradient(circle, rgba(34, 211, 238, 0.2) 0%, transparent 70%);
          animation: sway2 14s ease-in-out infinite;
        }

        .hero__blob--3 {
          width: 35%;
          height: 35%;
          bottom: 15%;
          left: 30%;
          background: radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, transparent 70%);
          animation: sway3 16s ease-in-out infinite;
        }

        .hero__blob--4 {
          width: 30%;
          height: 30%;
          top: 10%;
          left: 50%;
          background: radial-gradient(circle, rgba(34, 211, 238, 0.12) 0%, transparent 70%);
          animation: sway4 10s ease-in-out infinite;
        }

        @keyframes sway1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(5%, 8%) scale(1.05); }
          50% { transform: translate(-3%, 4%) scale(0.95); }
          75% { transform: translate(4%, -6%) scale(1.02); }
        }

        @keyframes sway2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(-6%, -4%) scale(1.03); }
          50% { transform: translate(4%, 6%) scale(0.97); }
          75% { transform: translate(-3%, 5%) scale(1.04); }
        }

        @keyframes sway3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(7%, -5%) scale(0.96); }
          50% { transform: translate(-5%, -3%) scale(1.06); }
          75% { transform: translate(3%, 7%) scale(0.98); }
        }

        @keyframes sway4 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(-8%, 6%) scale(1.04); }
          66% { transform: translate(6%, -8%) scale(0.96); }
        }

        /* Reduce motion for accessibility */
        @media (prefers-reduced-motion: reduce) {
          .hero__blob {
            animation: none !important;
          }
        }

        .hero__content {
          max-width: 900px;
          position: relative;
          z-index: 1;
        }
        .hero__layout {
          display: flex;
          align-items: center;
          gap: 3rem;
        }
        .hero__text {
          flex: 1;
        }
        .hero__photo-wrapper {
          flex-shrink: 0;
          width: 200px;
          height: 200px;
          border-radius: 50%;
          border: 3px solid var(--color-border);
          overflow: hidden;
          box-shadow: 0 8px 32px rgba(99, 102, 241, 0.2), 0 0 60px rgba(99, 102, 241, 0.08);
          animation: floatPhoto 6s ease-in-out infinite;
        }
        .hero__photo {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        @keyframes floatPhoto {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero__photo-wrapper {
            animation: none !important;
          }
        }
        @media (max-width: 600px) {
          .hero__layout {
            flex-direction: column-reverse;
            text-align: center;
          }
          .hero__photo-wrapper {
            width: 150px;
            height: 150px;
          }
          .hero__cta {
            justify-content: center;
          }
        }
        .hero__greeting {
          color: var(--color-secondary);
          font-size: 1rem;
          font-weight: 500;
          margin-bottom: 0.75rem;
        }
        .hero__name {
          font-size: clamp(2.5rem, 6vw, 4rem);
          font-weight: 700;
          margin-bottom: 0.25rem;
          background: linear-gradient(135deg, var(--color-text), var(--color-primary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hero__title {
          font-size: clamp(1.25rem, 3vw, 1.75rem);
          font-weight: 500;
          color: var(--color-text-muted);
          margin-bottom: 1.5rem;
        }
        .hero__tagline {
          font-size: 1.1rem;
          color: var(--color-text-muted);
          max-width: 550px;
          line-height: 1.7;
          margin-bottom: 2rem;
        }
        .hero__cta {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .hero__btn {
          display: inline-block;
          padding: 12px 28px;
          border-radius: 8px;
          font-size: 0.95rem;
          font-weight: 600;
          text-decoration: none;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .hero__btn:hover {
          transform: translateY(-2px);
        }
        .hero__btn--primary {
          background: var(--color-primary);
          color: white;
          box-shadow: 0 4px 20px rgba(99, 102, 241, 0.3);
        }
        .hero__btn--primary:hover {
          box-shadow: 0 6px 30px rgba(99, 102, 241, 0.4);
          color: white;
        }
        .hero__btn--secondary {
          border: 1px solid var(--color-border);
          color: var(--color-text);
          background: transparent;
        }
        .hero__btn--secondary:hover {
          border-color: var(--color-primary);
          color: var(--color-text);
        }
      `}</style>
    </section>
  )
}

export default HeroSection

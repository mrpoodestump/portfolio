import React, { useState, useEffect } from 'react'

const navLinks = [
  { label: 'Project', href: '#project' },
  { label: 'Demos', href: '#demos' },
  { label: 'Skills', href: '#skills' },
  { label: 'About', href: '#about' },
]

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__inner">
        <a href="#hero" className="navbar__logo">WS</a>

        <div className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`}>
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="navbar__link"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div className="navbar__social">
            <a href="https://github.com/mrpoodestump" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
            </a>
            <a href="https://soundcloud.com/wesley-swedenburg" target="_blank" rel="noopener noreferrer" aria-label="SoundCloud">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M11.56 8.87V17h8.76c1.85-.13 3.31-1.63 3.31-3.52 0-1.9-1.56-3.45-3.47-3.45-.48 0-.93.1-1.35.27-.31-2.17-2.2-3.83-4.46-3.83-1.17 0-2.22.45-3.01 1.19-.13.12-.08.24.07.24h.15zm-1.39.16V17h.67V8.57c0-.15-.1-.2-.2-.12-.16.12-.32.26-.47.42v.16zm-1.34 1.34V17h.67V9.93c0-.11-.07-.16-.16-.1a6.27 6.27 0 00-.51.44v.1zm-1.33.97V17h.67v-5.3c0-.09-.07-.15-.15-.09-.18.14-.35.29-.52.45v.37zm-1.34.89V17h.67v-4.3c0-.08-.06-.13-.14-.08-.19.13-.36.27-.53.42v.19zM5.5 17h.67v-4.58c-.22.06-.44.14-.67.24V17zm-1.33.01h.67v-3.87c-.24.15-.46.32-.67.51v3.36zm-1.33 0h.67V14.2c-.25.27-.47.56-.67.88v1.93zm-1.33 0h.67v-.73a4.41 4.41 0 00-.67.73h0z"/></svg>
            </a>
          </div>
        </div>

        <button
          className={`navbar__hamburger ${menuOpen ? 'navbar__hamburger--open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <style>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 100;
          padding: 1rem 1.5rem;
          transition: background 0.3s, box-shadow 0.3s;
        }
        .navbar--scrolled {
          background: rgba(15, 15, 19, 0.9);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: 0 1px 0 var(--color-border);
        }
        .navbar__inner {
          max-width: 1100px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .navbar__logo {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--color-text);
          text-decoration: none;
          letter-spacing: -0.02em;
        }
        .navbar__logo:hover {
          color: var(--color-primary);
        }
        .navbar__links {
          display: flex;
          align-items: center;
          gap: 2rem;
        }
        .navbar__link {
          color: var(--color-text-muted);
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 500;
          transition: color 0.2s;
        }
        .navbar__link:hover {
          color: var(--color-text);
        }
        .navbar__social {
          display: flex;
          gap: 1rem;
          margin-left: 1rem;
          padding-left: 1rem;
          border-left: 1px solid var(--color-border);
        }
        .navbar__social a {
          color: var(--color-text-muted);
          transition: color 0.2s;
          display: flex;
        }
        .navbar__social a:hover {
          color: var(--color-primary);
        }
        .navbar__hamburger {
          display: none;
          flex-direction: column;
          gap: 5px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
        }
        .navbar__hamburger span {
          display: block;
          width: 24px;
          height: 2px;
          background: var(--color-text);
          transition: transform 0.3s, opacity 0.3s;
        }
        .navbar__hamburger--open span:nth-child(1) {
          transform: translateY(7px) rotate(45deg);
        }
        .navbar__hamburger--open span:nth-child(2) {
          opacity: 0;
        }
        .navbar__hamburger--open span:nth-child(3) {
          transform: translateY(-7px) rotate(-45deg);
        }

        @media (max-width: 768px) {
          .navbar__hamburger {
            display: flex;
          }
          .navbar__links {
            position: fixed;
            top: 0;
            right: 0;
            bottom: 0;
            width: 260px;
            background: var(--color-surface);
            flex-direction: column;
            align-items: flex-start;
            padding: 5rem 2rem 2rem;
            gap: 1.5rem;
            transform: translateX(100%);
            transition: transform 0.3s ease;
          }
          .navbar__links--open {
            transform: translateX(0);
          }
          .navbar__social {
            margin-left: 0;
            padding-left: 0;
            border-left: none;
            margin-top: 1rem;
            padding-top: 1rem;
            border-top: 1px solid var(--color-border);
          }
        }
      `}</style>
    </nav>
  )
}

export default Navbar

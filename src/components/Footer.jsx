import React from 'react'

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__links">
          <a href="mailto:wesleyswedenburg@gmail.com">Email</a>
          <a href="https://github.com/mrpoodestump" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="https://soundcloud.com/wesley-swedenburg" target="_blank" rel="noopener noreferrer">SoundCloud</a>
        </div>
        <p className="footer__copy">&copy; {new Date().getFullYear()} Wesley Swedenburg</p>
      </div>

      <style>{`
        .footer {
          border-top: 1px solid var(--color-border);
          padding: 2rem 1.5rem;
          margin-top: 2rem;
        }
        .footer__inner {
          max-width: 1100px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }
        .footer__links {
          display: flex;
          gap: 1.5rem;
        }
        .footer__links a {
          color: var(--color-text-muted);
          font-size: 0.85rem;
          text-decoration: none;
          transition: color 0.2s;
        }
        .footer__links a:hover {
          color: var(--color-primary);
        }
        .footer__copy {
          color: var(--color-text-muted);
          font-size: 0.8rem;
          margin: 0;
        }
      `}</style>
    </footer>
  )
}

export default Footer

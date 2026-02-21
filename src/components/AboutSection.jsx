import React from 'react'

const AboutSection = () => {
  return (
    <section id="about" className="section fade-section">
      <p className="section-subtitle">Personal</p>
      <h2 className="section-title">About Me</h2>

      <div className="about__content glass-card">
        <p>
          I hold a <strong>B.S. in Computer Science</strong> and a <strong>B.A. in Music</strong> from
          the University of New Mexico. I bring a creative and detail-oriented mindset to engineering,
          shaped by years of performing and composing.
        </p>
        <p>
          Outside of code, I perform weekly <strong>improv comedy</strong> at The Box Performance Space
          in Albuquerque, including shows alongside Bob Odenkirk and Rhea Seehorn (Better Call Saul).
          I accompany scenes with improvisational piano.
        </p>
        <p>
          I've composed and produced music for <strong>award-winning short films</strong> screened
          at festivals nationally, and was cast as "Shadow Figure" in the Amazon Prime
          series <em>Them</em>.
        </p>

        <div className="about__links">
          <a href="https://soundcloud.com/wesley-swedenburg" target="_blank" rel="noopener noreferrer" className="about__link">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M11.56 8.87V17h8.76c1.85-.13 3.31-1.63 3.31-3.52 0-1.9-1.56-3.45-3.47-3.45-.48 0-.93.1-1.35.27-.31-2.17-2.2-3.83-4.46-3.83-1.17 0-2.22.45-3.01 1.19-.13.12-.08.24.07.24h.15zm-1.39.16V17h.67V8.57c0-.15-.1-.2-.2-.12-.16.12-.32.26-.47.42v.16zm-1.34 1.34V17h.67V9.93c0-.11-.07-.16-.16-.1a6.27 6.27 0 00-.51.44v.1zm-1.33.97V17h.67v-5.3c0-.09-.07-.15-.15-.09-.18.14-.35.29-.52.45v.37zm-1.34.89V17h.67v-4.3c0-.08-.06-.13-.14-.08-.19.13-.36.27-.53.42v.19zM5.5 17h.67v-4.58c-.22.06-.44.14-.67.24V17zm-1.33.01h.67v-3.87c-.24.15-.46.32-.67.51v3.36zm-1.33 0h.67V14.2c-.25.27-.47.56-.67.88v1.93zm-1.33 0h.67v-.73a4.41 4.41 0 00-.67.73h0z"/></svg>
            SoundCloud
          </a>
        </div>
      </div>

      <style>{`
        .about__content {
          max-width: 700px;
        }
        .about__content p {
          color: var(--color-text-muted);
          line-height: 1.8;
        }
        .about__content strong {
          color: var(--color-text);
        }
        .about__links {
          display: flex;
          gap: 1.5rem;
          margin-top: 1rem;
        }
        .about__link {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--color-text-muted);
          font-size: 0.9rem;
          font-weight: 500;
          text-decoration: none;
          transition: color 0.2s;
        }
        .about__link:hover {
          color: var(--color-primary);
        }
      `}</style>
    </section>
  )
}

export default AboutSection

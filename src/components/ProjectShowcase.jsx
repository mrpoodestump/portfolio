import React from 'react'
import CellularAutomata from './CellularAutomata'
import screenshotLibrary from '../assets/screenshot-library.jpg'
import screenshotReadingLists from '../assets/screenshot-reading-lists.jpg'
import screenshotReader from '../assets/screenshot-reader.jpg'

const screenshots = [
  { src: screenshotLibrary, alt: 'Bookshare library view showing book covers in a grid' },
  { src: screenshotReader, alt: 'EPUB reader with TTS word-level highlighting on The Martian' },
  { src: screenshotReadingLists, alt: 'Reading lists including NYT Best Sellers and Newbery winners' },
]

const techStack = [
  'React Native', 'TypeScript', 'Rust', 'Swift', 'Kotlin',
  'AWS', 'GraphQL', 'Terraform', 'Detox', 'GitHub Actions',
  'Fastlane', 'Firebase', 'Apollo Client', 'i18next',
]

const highlights = [
  {
    title: 'Cross-Platform Rust Library',
    description: 'Built a shared Rust library with Mozilla UniFFI bindings to consolidate TTS playback, EPUB parsing, sentence tokenization, and full-text search across iOS and Android.',
  },
  {
    title: 'TTS with Word-Level Highlighting',
    description: 'Architected a text-to-speech playback system with native modules in Swift and Kotlin, supporting background audio, lock screen controls, and synchronized word-level text highlighting.',
  },
  {
    title: 'Accessibility-First Design',
    description: 'Full VoiceOver and TalkBack support with semantic roles, focus management, screen reader announcements, keyboard navigation, and customizable reading settings including Open Dyslexic font.',
  },
  {
    title: '26,000+ Installs',
    description: 'Shipped to both App Store and Google Play, providing access to Bookshare\'s catalog of over 1.3 million accessible titles for users with print disabilities.',
  },
]

const ProjectShowcase = () => {
  return (
    <section id="project" className="fade-section project-section">
      <CellularAutomata />
      <div className="project__inner">
      <p className="section-subtitle">Featured Project</p>
      <h2 className="section-title">Bookshare Mobile Reader</h2>
      <p className="project__role">
        Sole engineer and technical lead on a cross-platform React Native application
        providing accessible EPUB reading with text-to-speech for users with visual
        impairments, dyslexia, and other print disabilities. Owned the full stack —
        React Native frontend, native modules in Swift and Kotlin, shared Rust libraries,
        AWS backend infrastructure, CI/CD, and E2E testing.
      </p>

      <div className="project__pills">
        {techStack.map((tech) => (
          <span key={tech} className="pill">{tech}</span>
        ))}
      </div>

      <div className="project__highlights">
        {highlights.map((item) => (
          <div key={item.title} className="glass-card project__card">
            <h3 className="project__card-title">{item.title}</h3>
            <p className="project__card-desc">{item.description}</p>
          </div>
        ))}
      </div>

      <div className="project__screenshots">
        {screenshots.map((shot) => (
          <div key={shot.alt} className="project__screenshot-frame">
            <img src={shot.src} alt={shot.alt} className="project__screenshot-img" />
          </div>
        ))}
      </div>

      <div className="project__links">
        <a
          href="https://apps.apple.com/us/app/bookshare-mobile-reader/id1586574439"
          target="_blank"
          rel="noopener noreferrer"
          className="project__store-link"
        >
          App Store
        </a>
        <a
          href="https://play.google.com/store/apps/details?id=org.benetech.bookshare.reader"
          target="_blank"
          rel="noopener noreferrer"
          className="project__store-link"
        >
          Google Play
        </a>
      </div>
      </div>

      <style>{`
        .project-section {
          position: relative;
          overflow: hidden;
          width: 100%;
          padding: 5rem 0;
        }
        .project__inner {
          position: relative;
          z-index: 1;
          max-width: 1100px;
          margin: 0 auto;
          padding: 0 1.5rem;
        }
        .project__role {
          color: var(--color-text-muted);
          font-size: 1.05rem;
          max-width: 800px;
          line-height: 1.7;
          margin-bottom: 1.5rem;
        }
        .project__pills {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-bottom: 2.5rem;
        }
        .project__highlights {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 1.25rem;
          margin-bottom: 2.5rem;
        }
        .project__card {
          transition: transform 0.2s, border-color 0.2s;
        }
        .project__card:hover {
          transform: translateY(-4px);
          border-color: var(--color-primary);
        }
        .project__card-title {
          font-size: 1.1rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: var(--color-text);
        }
        .project__card-desc {
          color: var(--color-text-muted);
          font-size: 0.9rem;
          line-height: 1.6;
          margin: 0;
        }
        .project__screenshots {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          margin-bottom: 2rem;
        }
        .project__screenshot-frame {
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 16px;
          overflow: hidden;
          transition: transform 0.2s, border-color 0.2s;
        }
        .project__screenshot-frame:hover {
          transform: translateY(-4px);
          border-color: var(--color-primary);
        }
        .project__screenshot-img {
          width: 100%;
          height: auto;
          display: block;
        }
        .project__links {
          display: flex;
          gap: 1rem;
        }
        .project__store-link {
          display: inline-block;
          padding: 10px 24px;
          border: 1px solid var(--color-border);
          border-radius: 8px;
          color: var(--color-text);
          font-weight: 500;
          font-size: 0.9rem;
          text-decoration: none;
          transition: border-color 0.2s, background 0.2s;
        }
        .project__store-link:hover {
          border-color: var(--color-primary);
          background: var(--color-surface);
          color: var(--color-text);
        }
        @media (max-width: 600px) {
          .project__screenshots {
            grid-template-columns: repeat(2, 1fr);
          }
          .project__screenshots .project__screenshot-frame:last-child {
            display: none;
          }
        }
      `}</style>
    </section>
  )
}

export default ProjectShowcase

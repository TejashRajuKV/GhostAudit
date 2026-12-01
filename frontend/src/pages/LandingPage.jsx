import React from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

const journeys = [
  {
    number: '01',
    eyebrow: 'Spot the signal',
    title: 'Spot the signal.',
    description: 'Invoices · Vendors · Payments',
    image: '/feature_ghost_vendor.png',
    alt: 'A friendly ghost examining a suspicious invoice',
    tone: 'mint',
    link: '/login',
    cta: 'Explore risk triage',
  },
  {
    number: '02',
    eyebrow: 'Follow the evidence',
    title: 'Trace the evidence.',
    description: 'Context · Patterns · AI',
    image: '/feature_invoice_split.png',
    alt: 'Illustrated invoices showing how a split-payment pattern can appear',
    tone: 'peach',
    link: '/login',
    cta: 'See an investigation',
  },
  {
    number: '03',
    eyebrow: 'Close the loop',
    title: 'Close the loop.',
    description: 'Decisions · Reports · Audit trail',
    image: '/feature_compliance_shield.png',
    alt: 'An audit shield surrounded by reports and checklist pages',
    tone: 'butter',
    link: '/login',
    cta: 'View compliance tools',
  },
];

export default function LandingPage() {
  return (
    <div className="lp-root" id="top">
      <header className="lp-header">
        <nav className="lp-nav" aria-label="Main navigation">
          <a className="lp-nav-logo" href="#top" aria-label="GhostAudit home">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 10h.01M15 10h.01M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8Z" /></svg>
            <span>GhostAudit</span>
          </a>
          <div className="lp-nav-links">
            <a href="#journey">The journey</a>
            <a href="#tools">What you can do</a>
            <a href="#about">Our approach</a>
          </div>
          <Link to="/login" className="lp-nav-cta">Open your workspace <span aria-hidden="true">↗</span></Link>
        </nav>
      </header>

      <main>
        <section className="lp-hero" aria-labelledby="hero-title">
          <div className="lp-hero-copy">
            <span className="lp-kicker"><span className="lp-kicker-dot" /> Your audit, made clearer</span>
            <h1 id="hero-title">Audit, <em>without the fog.</em></h1>
            <p>AI-guided reviews. Human decisions.</p>
            <div className="lp-hero-actions">
              <Link to="/login" className="lp-button lp-button-light">Start an audit <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          <div className="lp-hero-sticker" aria-hidden="true"><span>ONE CLEAR</span><strong>TRAIL</strong><i>✳</i></div>
          <div className="lp-panorama-wrap">
            <img className="lp-panorama" src="/audit-journey-panorama.png" alt="A winding paper trail passes invoices, a vendor storefront, an audit shield, and an organized ledger, guided by a friendly ghost" />
            <div className="lp-panorama-caption"><span>THE WAY THROUGH THE PAPERWORK</span><span>01 — 03</span></div>
          </div>
          <svg className="lp-hero-route" viewBox="0 0 300 130" fill="none" aria-hidden="true"><path d="M8 6C65 6 35 76 105 76s72-67 125-49c33 12 22 75 62 75" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 11" /></svg>
        </section>

        <section className="lp-intro-band" id="journey">
          <div className="lp-intro-copy">
            <span className="lp-section-label">THE CLUES ARE ALREADY THERE</span>
            <h2>Make the<br /><em>connections.</em></h2>
            <p>Invoices · Vendors · Patterns</p>
            <Link to="/login" className="lp-arrow-link">See what connects <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="lp-intro-art">
            <span className="lp-intro-stamp">FOLLOW<br />THE FACTS</span>
            <img src="/feature_ghost_vendor.png" alt="A friendly ghost spots a clue on an invoice" />
            <span className="lp-intro-tag">A small detail can change the whole story</span>
          </div>
        </section>

        <section className="lp-journey" aria-label="The GhostAudit review journey">
          <div className="lp-journey-topline"><span>FOLLOW THE PAPER TRAIL</span><span>01 — 02 — 03</span></div>
          <svg className="lp-journey-path" viewBox="0 0 100 1000" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <path d="M5 35C45 35 40 122 92 160s-58 90-49 179 68 88 48 167S20 596 16 691s48 100 78 148" />
            <circle cx="5" cy="35" r="5" /><circle cx="92" cy="160" r="5" /><circle cx="43" cy="339" r="5" /><circle cx="91" cy="506" r="5" /><circle cx="16" cy="691" r="5" /><circle cx="94" cy="839" r="5" />
          </svg>
          {journeys.map((step, index) => (
            <article className={`lp-step lp-step-${index + 1} lp-tone-${step.tone}`} key={step.number}>
              <div className="lp-step-copy">
                <div className="lp-step-index"><span>{step.number}</span><i /></div>
                <p className="lp-step-eyebrow">{step.eyebrow}</p>
                <h2>{step.title}</h2>
                <p className="lp-step-description">{step.description}</p>
                <Link to={step.link} className="lp-arrow-link">{step.cta}<span aria-hidden="true">↗</span></Link>
              </div>
              <div className="lp-step-art"><img src={step.image} alt={step.alt} loading="lazy" /></div>
              <span className="lp-step-doodle" aria-hidden="true">{index === 1 ? '✳' : '·'}</span>
            </article>
          ))}
        </section>

        <section className="lp-toolkit" id="tools">
          <div className="lp-toolkit-heading">
            <span className="lp-section-label">THE REVIEW, AT A GLANCE</span>
            <h2>See the whole<br /><em>story unfold.</em></h2>
            <p>Signals, evidence, decisions.</p>
          </div>
          <div className="lp-dashboard-scene">
            <div className="lp-dash-window">
              <div className="lp-dash-top"><div className="lp-dash-brand"><span>✳</span> GhostAudit</div><div className="lp-dash-controls"><i /><i /><i /></div></div>
              <div className="lp-dash-body">
                <aside className="lp-dash-rail"><b>◈</b><b>◉</b><b>⇄</b><b>⬡</b><span /></aside>
                <div className="lp-dash-content">
                  <div className="lp-dash-heading"><span><small>MONDAY · REVIEW ROOM</small><strong>Good morning, team.</strong></span><i>Run scan ↗</i></div>
                  <div className="lp-dash-metrics"><div><small>OPEN REVIEWS</small><strong>12</strong><span className="lp-dash-meter"><i style={{width:'68%'}} /></span></div><div><small>HIGH PRIORITY</small><strong className="lp-dash-coral">04</strong><span className="lp-dash-meter"><i style={{width:'36%'}} /></span></div><div><small>REVIEWED</small><strong>28</strong><span className="lp-dash-meter"><i style={{width:'82%'}} /></span></div></div>
                  <div className="lp-dash-list-head"><strong>Needs a closer look</strong><span>View all →</span></div>
                  <div className="lp-dash-row"><i className="lp-dash-dot coral"/><span><b>Northstar Supplies</b><small>Invoice split · 3 invoices</small></span><em>HIGH</em><strong>86%</strong></div>
                  <div className="lp-dash-row"><i className="lp-dash-dot gold"/><span><b>Greenline Traders</b><small>Vendor signals · GSTIN check</small></span><em>MED</em><strong>72%</strong></div>
                  <div className="lp-dash-row"><i className="lp-dash-dot mint"/><span><b>Meridian Works</b><small>Payment timing · 52 days</small></span><em>REVIEW</em><strong>64%</strong></div>
                </div>
              </div>
            </div>
            <span className="lp-dash-float lp-dash-float-a">✳ Evidence linked</span>
            <span className="lp-dash-float lp-dash-float-b">✓ Reviewer-led</span>
          </div>
        </section>

        <section className="lp-about" id="about">
          <div className="lp-about-art"><img src="/section_ai_triage.png" alt="An illustrated AI assistant helping a reviewer organize evidence" loading="lazy" /></div>
          <div className="lp-about-copy">
            <span className="lp-section-label">A HUMAN-CENTERED COPILOT</span>
            <h2>AI finds clues.<br /><em>You decide.</em></h2>
            <p>Explainable insights. Evidence in view.</p>
            <div className="lp-about-chips"><span>✓ Evidence</span><span>✓ Context</span><span>✓ Your call</span></div>
            <Link to="/login" className="lp-button lp-button-ink">Meet your copilot <span aria-hidden="true">→</span></Link>
          </div>
        </section>

        <section className="lp-final-cta">
          <div className="lp-cta-stars" aria-hidden="true">✳　·　✳</div>
          <span className="lp-section-label">YOUR NEXT STEP STARTS HERE</span>
          <h2>Ready for<br /><em>a clearer review?</em></h2>
          <Link to="/login" className="lp-button lp-button-light">Open GhostAudit <span aria-hidden="true">↗</span></Link>
          <svg className="lp-cta-route" viewBox="0 0 340 150" fill="none" aria-hidden="true"><path d="M5 16c68 2 48 109 126 111s62-74 120-75 60 79 84 92" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 10" /></svg>
        </section>
      </main>

      <footer className="lp-footer">
        <a className="lp-nav-logo" href="#top"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 10h.01M15 10h.01M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8Z" /></svg><span>GhostAudit</span></a>
        <p>AI-powered fraud detection and compliance risk triage for modern finance teams.</p>
        <a className="lp-footer-top" href="#top">Back to the beginning ↑</a>
        <span className="lp-footer-copy">© 2026 GhostAudit · Every review deserves a clear trail.</span>
      </footer>
    </div>
  );
}

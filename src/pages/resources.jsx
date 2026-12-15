import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import '../css/resources.css';

const CARDS = [
  {
    icon: '💧',
    title: 'Hydrovac Services',
    description:
      'Non-destructive hydrovac excavation for utility locating, potholing, slot trenching, debris removal, and pipe cleaning. Safe, precise, and environmentally friendly.',
    bullets: [
      'Utility Locating & Potholing',
      'Slot Trenching & Daylighting',
      'Debris & Slurry Removal',
      'Pipe & Culvert Cleaning',
    ],
    cta: 'Request Hydrovac Services',
    href: '/hydrovac-services',
    accent: '#3b82f6',
  },
  {
    icon: '📄',
    title: 'Vendor Invoicing',
    description:
      'Submit invoices directly to Traffic & Barrier Solutions, LLC. Attach your PDF invoice and our team will review and process it promptly.',
    bullets: [
      'Attach your invoice PDF',
      'Instant email confirmation',
      'Track status through our team',
      'Secure & encrypted submission',
    ],
    cta: 'Submit an Invoice',
    href: '/vendor-invoice',
    accent: '#efad76',
  },
  {
    icon: '📋',
    title: 'New Customer Application',
    description:
      'Apply for a new customer credit account with Traffic & Barrier Solutions, LLC. Get access to our full range of traffic control products and services.',
    bullets: [
      'Credit account setup',
      'Access to all TBS services',
      'Dedicated account support',
      'Fast approval process',
    ],
    cta: 'Apply Now',
    href: '/customer-credit-application',
    accent: 'rgb(236, 77, 7)',
  },
];

export default function ResourcesPage() {
  const navigate = useNavigate();

  return (
    <div>
      <Header activePage="/resources" />
      <main className="resources-main">

        <div className="resources-banner">
          <p className="resources-eyebrow">Traffic &amp; Barrier Solutions</p>
          <h1 className="resources-title">Resources</h1>
          <p className="resources-subtitle">
            Everything you need to work with TBS — from service requests to invoicing and account setup.
          </p>
        </div>

        <section className="resources-grid-section">
          <div className="resources-grid">
            {CARDS.map((card) => (
              <article key={card.title} className="resources-card" style={{ '--card-accent': card.accent }}>
                <div className="resources-card-icon">{card.icon}</div>
                <h2 className="resources-card-title">{card.title}</h2>
                <p className="resources-card-desc">{card.description}</p>
                <ul className="resources-card-bullets">
                  {card.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <button
                  className="resources-card-btn"
                  onClick={() => navigate(card.href)}
                >
                  {card.cta} →
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="resources-contact-strip">
          <p className="resources-contact-text">
            Have questions? Our team is ready to help.
          </p>
          <button className="resources-contact-btn" onClick={() => navigate('/contact-us')}>
            Contact Us
          </button>
        </section>

      </main>
      <Footer />
    </div>
  );
}

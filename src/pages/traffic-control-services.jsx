import React from 'react';
import '../css/header.css';
import '../css/footer.css';
import '../css/trafficservice.css';
import Header from '../components/Header';
import Footer from '../components/Footer';
import images from '../utils/tbsImages';

const SERVICES = [
  {
    icon: images['../assets/flaggers/Flagger SVG Symbol With Stop.svg'].default,
    title: 'Traffic Control',
    desc: 'Full-service flagging, lane closures, and on-site traffic management for construction zones, utility work, and special events.',
    href: '/trafficcontrol',
    cta: 'Schedule Traffic Control',
  },
  {
    icon: images['../assets/flaggers/Traffic Plan.svg'].default,
    title: 'Traffic Control Plans',
    desc: 'MUTCD-compliant TCP design and permitting support for GDOT and local municipality projects across Georgia and the Southeast.',
    href: '/trafficplanning',
    cta: 'Request a TCP',
  },
  {
    icon: images['../assets/message and arrow boards/arrow board.jpg'].default,
    title: 'Equipment Rental & Sales',
    desc: 'Arrow boards, message boards, barrels, cones, barricades, and more — available for short-term rental or outright purchase.',
    href: '/rentals',
    cta: 'View Equipment',
  },
];

const STATS = [
  { value: 'MUTCD', label: 'Compliant Operations' },
  { value: 'GDOT', label: 'Approved Plans' },
  { value: '24/7', label: 'Emergency Response' },
  { value: 'SE', label: 'Regional Coverage' },
];

const TService = () => {
  return (
    <div>
      <Header activePage="/traffic-control-services" />

      {/* Hero Banner */}
      <div className="tcs-hero">
        <img
          className="tcs-hero__bg"
          src={images['../assets/flaggers/barrels.jpg'].default}
          alt="Traffic control setup"
        />
        <div className="tcs-hero__overlay" />
        <div className="tcs-hero__content">
          <p className="tcs-eyebrow">Traffic &amp; Barrier Solutions</p>
          <h1 className="tcs-hero__title">Traffic Control Services</h1>
          <p className="tcs-hero__sub">
            Safe, efficient, and MUTCD-compliant traffic management for every job site.
          </p>
          <a href="/contact-us" className="tcs-hero__cta">Get a Quote →</a>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="tcs-stats-strip">
        {STATS.map((s) => (
          <div key={s.label} className="tcs-stat">
            <span className="tcs-stat__value">{s.value}</span>
            <span className="tcs-stat__label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Intro */}
      <section className="tcs-intro">
        <div className="tcs-intro__inner">
          <div className="tcs-intro__text">
            <p className="tcs-section-eyebrow">What We Do</p>
            <h2 className="tcs-section-title">Make Your Construction Sites Safe &amp; Efficient</h2>
            <div className="tcs-divider" />
            <p className="tcs-intro__body">
              At TBS, traffic control is more than cones and flaggers — it's a comprehensive system
              designed to protect workers, motorists, and pedestrians. Our experienced team handles
              everything from single-lane closures to complex multi-phase highway projects, ensuring
              compliance with MUTCD Part 6 and GDOT standards on every job.
            </p>
            <p className="tcs-intro__body">
              Whether you need a certified flagger crew, a stamped traffic control plan, or equipment
              for your own crew, TBS has you covered across Georgia and the Southeast.
            </p>
          </div>
          <div className="tcs-intro__img-wrap">
            <img
              src={images['../assets/flaggers/barrels.jpg'].default}
              alt="Traffic control setup"
              className="tcs-intro__img"
            />
          </div>
        </div>
      </section>

      {/* Service Cards */}
      <section className="tcs-cards-section">
        <div className="tcs-cards-inner">
          <p className="tcs-section-eyebrow">Our Services</p>
          <h2 className="tcs-section-title">Choose a Service</h2>
          <div className="tcs-cards-grid">
            {SERVICES.map((svc) => (
              <div key={svc.title} className="tcs-card">
                <div className="tcs-card__img-wrap">
                  <img src={svc.icon} alt={svc.title} className="tcs-card__img" />
                </div>
                <div className="tcs-card__body">
                  <h3 className="tcs-card__title">{svc.title}</h3>
                  <p className="tcs-card__desc">{svc.desc}</p>
                  <a href={svc.href} className="tcs-card__btn">{svc.cta} →</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Strip */}
      <section className="tcs-cta-strip">
        <p className="tcs-cta-strip__text">Ready to schedule traffic control services?</p>
        <a href="/contact-us" className="tcs-cta-strip__btn">Contact Us Today</a>
      </section>

      <Footer />
    </div>
  );
};

export default TService;

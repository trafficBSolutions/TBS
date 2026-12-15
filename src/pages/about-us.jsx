import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MapComponent from '../components/AboutMap';
import HomePhotoGallery from '../components/AboutPhotos';
import images from '../utils/tbsImages';
import '../css/about.css';
import '../css/header.css';
import '../css/footer.css';

const img = (key) => images[key]?.default ?? '';

const SERVICES = [
  { icon: '🚦', title: 'Traffic Control', desc: 'Expert flagging, lane closures, and full traffic management for construction sites, events, and roadway projects.' },
  { icon: '📐', title: 'Traffic Control Plans', desc: 'MUTCD-compliant TCP design and permitting support for GDOT and local municipality projects across the Southeast.' },
  { icon: '🔩', title: 'Bollards & Wheel Stops', desc: 'Supply and installation of steel, concrete, and decorative bollards for perimeter security and parking control.' },
  { icon: '🪧', title: 'Sign Manufacturing', desc: 'Custom and standard traffic sign fabrication — MUTCD-compliant reflective sheeting, aluminum blanks, and post installation.' },
  { icon: '🦺', title: 'PPE Sales', desc: 'High-visibility vests, hard hats, gloves, and full safety gear for crews and contractors at competitive pricing.' },
  { icon: '🚧', title: 'Equipment Rental & Sales', desc: 'Arrow boards, message boards, barrels, cones, barricades, and more — available for rent or purchase.' },
  { icon: '💧', title: 'Hydrovac Services', desc: 'Non-destructive hydrovac excavation for utility locating, potholing, slot trenching, and debris removal.' },
];

const STATS = [
  { value: '10+', label: 'Years of Experience' },
  { value: '500+', label: 'Projects Completed' },
  { value: '4', label: 'States Served' },
  { value: '24/7', label: 'Emergency Response' },
];

const About = () => {
  return (
    <div>
      <Header activePage="/about-us" />

      {/* Hero Banner */}
      <div className="about-hero">
        <video className="about-hero__video" autoPlay loop muted playsInline>
          <source src={img('../assets/videos/TBS Roadblock Video.mp4')} type="video/mp4" />
        </video>
        <div className="about-hero__overlay" />
        <div className="about-hero__content">
          <p className="about-hero__eyebrow">Traffic &amp; Barrier Solutions, LLC</p>
          <h1 className="about-hero__title">Built for the Road.<br />Built for Safety.</h1>
          <p className="about-hero__sub">Georgia's trusted traffic control and barrier solutions provider since day one.</p>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="about-stats-strip">
        {STATS.map((s) => (
          <div key={s.label} className="about-stat">
            <span className="about-stat__value">{s.value}</span>
            <span className="about-stat__label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Mission Section */}
      <section className="about-mission">
        <div className="about-mission__inner">
          <div className="about-mission__text">
            <p className="about-section-eyebrow">Who We Are</p>
            <h2 className="about-section-title">A Comprehensive Traffic &amp; Safety Partner</h2>
            <div className="about-mission__divider" />
            <p className="about-mission__body">
              Traffic &amp; Barrier Solutions, LLC is a full-service traffic management and safety solutions provider
              dedicated to protecting workers, motorists, and pedestrians across the Southeast. From expert traffic
              control planning and implementation to bollard installation, sign manufacturing, PPE sales, and hydrovac
              excavation — our experienced team delivers results on every job site.
            </p>
            <p className="about-mission__body">
              With a commitment to excellence, MUTCD compliance, and customer satisfaction, TBS is your trusted
              partner for all traffic and barrier needs — whether it's a single-lane closure or a full highway project.
            </p>
            <a href="/contact-us" className="about-mission__cta">Get in Touch →</a>
          </div>
          <div className="about-mission__logo-wrap">
            <img
              src={img('../assets/tbs_companies/TBS New logo White.svg')}
              alt="TBS Logo"
              className="about-mission__logo"
            />
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="about-services">
        <div className="about-services__inner">
          <p className="about-section-eyebrow">What We Do</p>
          <h2 className="about-section-title">Our Services</h2>
          <div className="about-services__grid">
            {SERVICES.map((svc) => (
              <div key={svc.title} className="about-service-card">
                <span className="about-service-card__icon">{svc.icon}</span>
                <h3 className="about-service-card__title">{svc.title}</h3>
                <p className="about-service-card__desc">{svc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Map + Gallery */}
      <section className="about-map-gallery">
        <div className="about-map-gallery__map">
          <MapComponent />
        </div>
        <div className="about-map-gallery__photos">
          <HomePhotoGallery />
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;

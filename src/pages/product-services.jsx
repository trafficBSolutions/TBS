import React from 'react';
import '../css/header.css';
import '../css/footer.css';
import '../css/productservice.css';
import images from '../utils/tbsImages';
import Header from '../components/Header';
import Footer from '../components/Footer';

const PRODUCTS = [
  {
    img: images['../assets/bollards/Bollards and Wheels.jpg'].default,
    title: 'Bollards & Wheel Stops',
    desc: 'Steel, concrete, and decorative bollards plus rubber and concrete wheel stops — supply and professional installation for parking lots, storefronts, and perimeter security.',
    href: '/bollardswheels',
    cta: 'View Bollards & Wheel Stops',
  },
  {
    img: images['../assets/road signs/Speed Limit 18x24 (1).svg'].default,
    title: 'Traffic Sign Manufacturing',
    desc: 'Custom and standard MUTCD-compliant traffic signs — reflective sheeting on aluminum blanks with post installation available. City limits, street signs, warning signs, and more.',
    href: '/signs',
    cta: 'View Sign Manufacturing',
  },
  {
    img: images['../assets/ppes/radians.jpg'].default,
    title: 'PPE Sales',
    desc: 'High-visibility vests, hard hats, gloves, rain gear, and full safety apparel for crews and contractors. Competitive pricing on top brands.',
    href: '/ppe',
    cta: 'View PPE',
  },
  {
    img: images['../assets/hydrovac/hydrovac sighting.png'].default,
    title: 'Hydrovac Services',
    desc: 'Non-destructive hydrovac excavation for utility locating, potholing, slot trenching, debris removal, and pipe cleaning across the Southeast.',
    href: '/hydrovac-services',
    cta: 'View Hydrovac Services',
  },
];

const Product = () => {
  return (
    <div>
      <Header activePage="/product-services" />

      {/* Hero Banner */}
      <div className="ps-hero">
        <img
          className="ps-hero__bg"
          src={images['../assets/bollards/asphalt.jpg'].default}
          alt="Product services"
        />
        <div className="ps-hero__overlay" />
        <div className="ps-hero__content">
          <p className="ps-eyebrow">Traffic &amp; Barrier Solutions</p>
          <h1 className="ps-hero__title">Product Services</h1>
          <p className="ps-hero__sub">
            High-quality traffic and safety products tailored to your project needs.
          </p>
          <a href="/contact-us" className="ps-hero__cta">Get in Touch →</a>
        </div>
      </div>

      {/* Intro */}
      <section className="ps-intro">
        <div className="ps-intro__inner">
          <p className="ps-section-eyebrow">What We Offer</p>
          <h2 className="ps-section-title">Explore Our Product Offerings</h2>
          <div className="ps-divider" />
          <p className="ps-intro__body">
            At TBS, we understand the importance of providing top-notch products to our clients.
            From custom traffic sign manufacturing and bollard installation to PPE sales and hydrovac
            excavation — we deliver high-quality solutions tailored to your specific needs with a
            commitment to excellence and compliance.
          </p>
        </div>
      </section>

      {/* Product Cards */}
      <section className="ps-cards-section">
        <div className="ps-cards-inner">
          <div className="ps-cards-grid">
            {PRODUCTS.map((p) => (
              <div key={p.title} className="ps-card">
                <div className="ps-card__img-wrap">
                  <img src={p.img} alt={p.title} className="ps-card__img" />
                </div>
                <div className="ps-card__body">
                  <h3 className="ps-card__title">{p.title}</h3>
                  <p className="ps-card__desc">{p.desc}</p>
                  <a href={p.href} className="ps-card__btn">{p.cta} →</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Strip */}
      <section className="ps-cta-strip">
        <p className="ps-cta-strip__text">Need a custom product or bulk order?</p>
        <a href="/contact-us" className="ps-cta-strip__btn">Contact Us Today</a>
      </section>

      <Footer />
    </div>
  );
};

export default Product;

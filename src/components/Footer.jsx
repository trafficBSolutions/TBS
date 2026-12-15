import React from 'react';
import images from '../utils/tbsImages';

const img = (key) => images[key]?.default ?? '';

function Footer() {
  return (
    <>
      <footer className="footer">
        <div className="footer__inner">

          {/* Col 1 — Brand */}
          <div className="footer__brand">
            <img
              className="footer__logo"
              alt="TBS logo"
              src={img('../assets/tbs_companies/TBS New logo White.svg')}
            />
            <p className="footer__tagline">
              Georgia's trusted traffic control &amp; barrier solutions provider.
            </p>
            <div className="footer__social">
              <a href="https://www.facebook.com/tbssigns2022/" target="_blank" rel="noopener noreferrer" className="footer__social-link" aria-label="Facebook">
                <img src={img('../assets/social media/facebook.png')} alt="Facebook" />
              </a>
              <a href="https://www.tiktok.com/@tbsmaterialworx?_t=8lf08Hc9T35&_r=1" target="_blank" rel="noopener noreferrer" className="footer__social-link" aria-label="TikTok">
                <img src={img('../assets/social media/tiktok.png')} alt="TikTok" />
              </a>
              <a href="https://www.instagram.com/tbsmaterialworx?igsh=YzV4b3doaTExcjN4&utm_source=qr" target="_blank" rel="noopener noreferrer" className="footer__social-link" aria-label="Instagram">
                <img src={img('../assets/social media/instagram.png')} alt="Instagram" />
              </a>
            </div>
          </div>

          {/* Col 2 — Services */}
          <div className="footer__col">
            <h3 className="footer__col-title">Services</h3>
            <ul className="footer__links">
              <li><a href="/traffic-control-services">Traffic Control Services</a></li>
              <li><a href="/trafficcontrol">Schedule Traffic Control</a></li>
              <li><a href="/trafficplanning">Traffic Control Plans</a></li>
              <li><a href="/rentals">Equipment Rental &amp; Sales</a></li>
              <li><a href="/product-services">Product Services</a></li>
              <li><a href="/hydrovac-services">Hydrovac Services</a></li>
              <li><a href="/bollardswheels">Bollards &amp; Wheel Stops</a></li>
              <li><a href="/signs">Sign Manufacturing</a></li>
              <li><a href="/ppe">PPE Sales</a></li>
            </ul>
          </div>

          {/* Col 3 — Resources */}
          <div className="footer__col">
            <h3 className="footer__col-title">Resources</h3>
            <ul className="footer__links">
              <li><a href="/resources">Resources</a></li>
              <li><a href="/vendor-invoice">Submit a Vendor Invoice</a></li>
              <li><a href="/customer-credit-application">New Customer Application</a></li>
              <li><a href="/about-us">About Us</a></li>
              <li><a href="/contact-us">Contact Us</a></li>
              <li><a href="/applynow">Careers</a></li>
            </ul>
          </div>

          {/* Col 4 — Contact */}
          <div className="footer__col">
            <h3 className="footer__col-title">Contact</h3>
            <ul className="footer__contact-list">
              <li>
                <span className="footer__contact-icon">📍</span>
                <a
                  href="https://www.google.com/maps/place/Traffic+and+Barrier+Solutions,+LLC/@34.5117779,-84.9474798,123m"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  723 N Wall St<br />Calhoun, GA 30701
                </a>
              </li>
              <li>
                <span className="footer__contact-icon">📧</span>
                <a href="mailto:tbsolutions9@gmail.com">tbsolutions9@gmail.com</a>
              </li>
              <li>
                <span className="footer__contact-icon">🌐</span>
                <a href="https://www.material-worx.com" target="_blank" rel="noopener noreferrer">material-worx.com</a>
              </li>
            </ul>
            <div className="footer__safety">
              <p className="footer__safety-text">
                <strong>Safety First:</strong> MUTCD &amp; GDOT compliant operations on every job site.
              </p>
            </div>
          </div>

        </div>
      </footer>

      <div className="footer__bottom">
        <p>&copy; {new Date().getFullYear()} Traffic &amp; Barrier Solutions, LLC &mdash; All Rights Reserved.</p>
        <p>Website by <a href="https://www.material-worx.com/portfolio" target="_blank" rel="noopener noreferrer">MX Systems</a></p>
      </div>
    </>
  );
}

export default Footer;

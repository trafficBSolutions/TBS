import React, { useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Header from '../components/Header';
import Footer from '../components/Footer';
import '../css/customer-application.css';
import '../css/header.css';
import '../css/footer.css';

const states = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY'
];

const paymentTermsOptions = ['Net 15', 'Net 30', 'Net 45', 'Net 60', 'COD', 'Other'];

export default function CustomerCreditApplication() {
  const [formData, setFormData] = useState({
    companyName: '', contactName: '', email: '', phone: '',
    address: '', city: '', state: '', zip: '',
    businessType: '', yearsInBusiness: '', taxId: '',
    creditAmount: '', paymentTerms: '', message: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handlePhoneChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '');
    const formatted = raw.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
    setFormData(prev => ({ ...prev, phone: formatted }));
    if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.companyName.trim()) newErrors.companyName = 'Company name is required.';
    if (!formData.contactName.trim()) newErrors.contactName = 'Contact name is required.';
    if (!formData.email.trim()) newErrors.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Enter a valid email.';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required.';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setIsSubmitting(true);
    try {
      await axios.post('https://tbs-server.onrender.com/customer-credit-application', formData);
      toast.success('Application submitted successfully! Check your email for confirmation.');
      setFormData({
        companyName: '', contactName: '', email: '', phone: '',
        address: '', city: '', state: '', zip: '',
        businessType: '', yearsInBusiness: '', taxId: '',
        creditAmount: '', paymentTerms: '', message: ''
      });
      setErrors({});
    } catch {
      toast.error('Submission failed. Please try again or call us at (706) 263-0175.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <Header activePage="/customer-credit-application" />
      <ToastContainer position="top-center" autoClose={5000} />
      <main className="cca-main">
        <div className="cca-hero">
          <h1 className="cca-hero-title">New Customer &amp; Credit Application</h1>
          <p className="cca-hero-sub">Traffic &amp; Barrier Solutions, LLC</p>
        </div>

        <div className="cca-content">
          <div className="cca-pdf-section">
            <div className="cca-pdf-card">
              <div className="cca-pdf-icon">📄</div>
              <h2 className="cca-pdf-title">Download PDF Application</h2>
              <p className="cca-pdf-text">
                Download our official New Customer &amp; Credit Application PDF, fill it out, and return it to us by email or in person.
              </p>
              <a
                href="/TBS_New_Customer_Application.pdf"
                download="TBS_New_Customer_Application.pdf"
                className="cca-download-btn"
              >
                ⬇ Download PDF Application
              </a>
              <p className="cca-pdf-return">
                Return completed forms to:{' '}
                <a href="mailto:trafficandbarriersolutions.ap@gmail.com">
                  trafficandbarriersolutions.ap@gmail.com
                </a>
              </p>
            </div>
          </div>

          <div className="cca-divider">
            <span>— OR FILL OUT ONLINE —</span>
          </div>

          <form className="cca-form" onSubmit={handleSubmit} noValidate>
            <h2 className="cca-form-title">Online Application Form</h2>
            <p className="cca-form-note">Fields marked with * are required. A confirmation email will be sent to you upon submission.</p>

            <div className="cca-section-label">Company Information</div>

            <div className="cca-field">
              <label>Company Name *</label>
              <input name="companyName" type="text" placeholder="Enter company name" value={formData.companyName} onChange={handleChange} />
              {errors.companyName && <span className="cca-error">{errors.companyName}</span>}
            </div>

            <div className="cca-row">
              <div className="cca-field">
                <label>Contact Name *</label>
                <input name="contactName" type="text" placeholder="First & Last Name" value={formData.contactName} onChange={handleChange} />
                {errors.contactName && <span className="cca-error">{errors.contactName}</span>}
              </div>
              <div className="cca-field">
                <label>Phone Number *</label>
                <input name="phone" type="text" placeholder="(706) 000-0000" value={formData.phone} onChange={handlePhoneChange} maxLength={14} />
                {errors.phone && <span className="cca-error">{errors.phone}</span>}
              </div>
            </div>

            <div className="cca-field">
              <label>Email Address *</label>
              <input name="email" type="email" placeholder="company@email.com" value={formData.email} onChange={handleChange} />
              {errors.email && <span className="cca-error">{errors.email}</span>}
            </div>

            <div className="cca-field">
              <label>Street Address</label>
              <input name="address" type="text" placeholder="123 Main St" value={formData.address} onChange={handleChange} />
            </div>

            <div className="cca-row cca-row--3">
              <div className="cca-field">
                <label>City</label>
                <input name="city" type="text" placeholder="City" value={formData.city} onChange={handleChange} />
              </div>
              <div className="cca-field">
                <label>State</label>
                <select name="state" value={formData.state} onChange={handleChange}>
                  <option value="">State</option>
                  {states.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="cca-field">
                <label>Zip Code</label>
                <input name="zip" type="text" placeholder="30701" value={formData.zip} onChange={handleChange} maxLength={5} />
              </div>
            </div>

            <div className="cca-section-label">Business Details</div>

            <div className="cca-row">
              <div className="cca-field">
                <label>Type of Business</label>
                <input name="businessType" type="text" placeholder="e.g. General Contractor, Utility" value={formData.businessType} onChange={handleChange} />
              </div>
              <div className="cca-field">
                <label>Years in Business</label>
                <input name="yearsInBusiness" type="number" placeholder="e.g. 5" value={formData.yearsInBusiness} onChange={handleChange} min="0" />
              </div>
            </div>

            <div className="cca-field">
              <label>Federal Tax ID / EIN</label>
              <input name="taxId" type="text" placeholder="XX-XXXXXXX" value={formData.taxId} onChange={handleChange} />
            </div>

            <div className="cca-section-label">Credit Request</div>

            <div className="cca-row">
              <div className="cca-field">
                <label>Requested Credit Amount</label>
                <input name="creditAmount" type="text" placeholder="e.g. $5,000" value={formData.creditAmount} onChange={handleChange} />
              </div>
              <div className="cca-field">
                <label>Preferred Payment Terms</label>
                <select name="paymentTerms" value={formData.paymentTerms} onChange={handleChange}>
                  <option value="">Select Terms</option>
                  {paymentTermsOptions.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div className="cca-field">
              <label>Additional Notes / Message</label>
              <textarea name="message" placeholder="Any additional information about your company or credit needs..." value={formData.message} onChange={handleChange} rows={4} />
            </div>

            <button type="submit" className="cca-submit-btn" disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="cca-spinner-wrap"><span className="cca-spinner" /> Submitting...</span>
              ) : 'Submit Application'}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}

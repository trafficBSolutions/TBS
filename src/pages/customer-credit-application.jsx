import React, { useState, useRef } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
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

const emptyRef = () => ({ companyName: '', contactName: '', phone: '', email: '' });

const INIT = {
  // 01
  companyName: '', dba: '', address: '', city: '', state: '', zip: '',
  mainPhone: '', companyEmail: '', primaryContact: '', primaryContactTitle: '',
  primaryContactPhone: '', primaryContactEmail: '', businessType: '', yearsInBusiness: '',
  // 02
  apContactName: '', apDirectPhone: '', invoiceEmail: '', alternateEmail: '',
  poRequired: '', creditLimit: '', billingInstructions: '',
  // 03
  references: [emptyRef(), emptyRef(), emptyRef()],
  // 04
  paymentMethod: '',
  // 05
  bankName: '', accountHolderName: '', abaRouting: '', accountNumber: '',
  accountType: '', bankContact: '',
  // 06
  w9Attached: false,
  // 07
  authorizedRepName: '', authorizedRepTitle: '',
};

export default function CustomerCreditApplication() {
  const [formData, setFormData] = useState(INIT);
  const [w9File, setW9File] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const recaptchaRef = useRef(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handlePhone = (name) => (e) => {
    const raw = e.target.value.replace(/\D/g, '');
    const fmt = raw.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
    setFormData(prev => ({ ...prev, [name]: fmt }));
  };

  const handleRef = (i, field) => (e) => {
    const refs = formData.references.map((r, idx) =>
      idx === i ? { ...r, [field]: e.target.value } : r
    );
    setFormData(prev => ({ ...prev, references: refs }));
  };

  const validate = () => {
    const e = {};
    if (!formData.companyName.trim()) e.companyName = 'Legal company name is required.';
    if (!formData.primaryContact.trim()) e.primaryContact = 'Primary contact is required.';
    if (!formData.companyEmail.trim()) e.companyEmail = 'Company email is required.';
    else if (!/\S+@\S+\.\S+/.test(formData.companyEmail)) e.companyEmail = 'Enter a valid email.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }
    const recaptchaToken = recaptchaRef.current?.getValue();
    if (!recaptchaToken) {
      setErrors(prev => ({ ...prev, recaptcha: 'Please complete the reCAPTCHA.' }));
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('recaptchaToken', recaptchaToken);
      Object.entries(formData).forEach(([key, val]) => {
        if (key === 'references') payload.append(key, JSON.stringify(val));
        else payload.append(key, val);
      });
      if (w9File) payload.append('w9', w9File);
      await axios.post('https://tbs-server.onrender.com/customer-credit-application', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Application submitted! Check your email for confirmation.');
      setFormData(INIT);
      setW9File(null);
      setErrors({});
      recaptchaRef.current?.reset();
    } catch (err) {
      const msg = err.response?.data?.error;
      toast.error(msg === 'reCAPTCHA verification failed.' ? msg : 'Submission failed. Please try again or call (706) 263-0175.');
      recaptchaRef.current?.reset();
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
                Download our official New Customer &amp; Credit Application PDF, fill it out, and return it with a signed IRS Form W-9.
              </p>
              <a href="/TBS_New_Customer_Application.pdf" download="TBS_New_Customer_Application.pdf" className="cca-download-btn">
                ⬇ Download PDF Application
              </a>
              <p className="cca-pdf-return">
                Return completed forms to:{' '}
                <a href="mailto:trafficandbarriersolutions.ap@gmail.com">trafficandbarriersolutions.ap@gmail.com</a>
              </p>
            </div>
          </div>

          <div className="cca-divider"><span>— OR FILL OUT ONLINE —</span></div>

          <form className="cca-form" onSubmit={handleSubmit} noValidate>
            <h2 className="cca-form-title">Online Application Form</h2>
            <p className="cca-form-note">Fields marked * are required. A confirmation email will be sent upon submission.</p>

            {/* 01 Company Information */}
            <div className="cca-section-label">01 — Company Information</div>

            <div className="cca-row">
              <div className="cca-field">
                <label>Legal Company Name *</label>
                <input name="companyName" type="text" placeholder="Legal company name" value={formData.companyName} onChange={handleChange} />
                {errors.companyName && <span className="cca-error">{errors.companyName}</span>}
              </div>
              <div className="cca-field">
                <label>DBA (if applicable)</label>
                <input name="dba" type="text" placeholder="Doing business as" value={formData.dba} onChange={handleChange} />
              </div>
            </div>

            <div className="cca-field">
              <label>Billing Street Address</label>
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
                <label>ZIP</label>
                <input name="zip" type="text" placeholder="30701" value={formData.zip} onChange={handleChange} maxLength={5} />
              </div>
            </div>

            <div className="cca-row">
              <div className="cca-field">
                <label>Main Phone</label>
                <input name="mainPhone" type="text" placeholder="(706) 000-0000" value={formData.mainPhone} onChange={handlePhone('mainPhone')} maxLength={14} />
              </div>
              <div className="cca-field">
                <label>Company Email *</label>
                <input name="companyEmail" type="email" placeholder="company@email.com" value={formData.companyEmail} onChange={handleChange} />
                {errors.companyEmail && <span className="cca-error">{errors.companyEmail}</span>}
              </div>
            </div>

            <div className="cca-row">
              <div className="cca-field">
                <label>Primary Contact *</label>
                <input name="primaryContact" type="text" placeholder="Full name" value={formData.primaryContact} onChange={handleChange} />
                {errors.primaryContact && <span className="cca-error">{errors.primaryContact}</span>}
              </div>
              <div className="cca-field">
                <label>Title</label>
                <input name="primaryContactTitle" type="text" placeholder="e.g. Owner, Controller" value={formData.primaryContactTitle} onChange={handleChange} />
              </div>
            </div>

            <div className="cca-row">
              <div className="cca-field">
                <label>Contact Phone</label>
                <input name="primaryContactPhone" type="text" placeholder="(706) 000-0000" value={formData.primaryContactPhone} onChange={handlePhone('primaryContactPhone')} maxLength={14} />
              </div>
              <div className="cca-field">
                <label>Contact Email</label>
                <input name="primaryContactEmail" type="email" placeholder="contact@email.com" value={formData.primaryContactEmail} onChange={handleChange} />
              </div>
            </div>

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

            {/* 02 Accounts Payable */}
            <div className="cca-section-label">02 — Accounts Payable</div>

            <div className="cca-row">
              <div className="cca-field">
                <label>AP Contact Name</label>
                <input name="apContactName" type="text" placeholder="Full name" value={formData.apContactName} onChange={handleChange} />
              </div>
              <div className="cca-field">
                <label>Direct Phone</label>
                <input name="apDirectPhone" type="text" placeholder="(706) 000-0000" value={formData.apDirectPhone} onChange={handlePhone('apDirectPhone')} maxLength={14} />
              </div>
            </div>

            <div className="cca-row">
              <div className="cca-field">
                <label>Invoice Delivery Email</label>
                <input name="invoiceEmail" type="email" placeholder="invoices@email.com" value={formData.invoiceEmail} onChange={handleChange} />
              </div>
              <div className="cca-field">
                <label>Alternate Email</label>
                <input name="alternateEmail" type="email" placeholder="alt@email.com" value={formData.alternateEmail} onChange={handleChange} />
              </div>
            </div>

            <div className="cca-row">
              <div className="cca-field">
                <label>Purchase Order Required?</label>
                <select name="poRequired" value={formData.poRequired} onChange={handleChange}>
                  <option value="">Select</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>
              <div className="cca-field">
                <label>Requested Credit Limit (optional)</label>
                <input name="creditLimit" type="text" placeholder="e.g. $10,000" value={formData.creditLimit} onChange={handleChange} />
              </div>
            </div>

            <div className="cca-field">
              <label>Special Billing Instructions / Portal Requirements</label>
              <textarea name="billingInstructions" placeholder="Any special billing notes..." value={formData.billingInstructions} onChange={handleChange} rows={3} />
            </div>

            {/* 03 Trade Credit References */}
            <div className="cca-section-label">03 — Trade Credit References</div>
            <p className="cca-form-note" style={{ marginTop: 0 }}>Provide three suppliers or service providers with an established payment history.</p>

            {formData.references.map((ref, i) => (
              <div key={i} className="cca-ref-block">
                <div className="cca-ref-label">Reference {i + 1}</div>
                <div className="cca-row">
                  <div className="cca-field">
                    <label>Company Name</label>
                    <input type="text" placeholder="Company name" value={ref.companyName} onChange={handleRef(i, 'companyName')} />
                  </div>
                  <div className="cca-field">
                    <label>Contact Name</label>
                    <input type="text" placeholder="Contact name" value={ref.contactName} onChange={handleRef(i, 'contactName')} />
                  </div>
                </div>
                <div className="cca-row">
                  <div className="cca-field">
                    <label>Phone</label>
                    <input type="text" placeholder="(706) 000-0000" value={ref.phone} onChange={handleRef(i, 'phone')} maxLength={14} />
                  </div>
                  <div className="cca-field">
                    <label>Email</label>
                    <input type="email" placeholder="ref@email.com" value={ref.email} onChange={handleRef(i, 'email')} />
                  </div>
                </div>
              </div>
            ))}

            {/* 04 Preferred Payment Method */}
            <div className="cca-section-label">04 — Preferred Payment Method</div>
            <div className="cca-radio-group">
              {['Check', 'Card', 'ACH'].map(m => (
                <label key={m} className="cca-radio-label">
                  <input type="radio" name="paymentMethod" value={m} checked={formData.paymentMethod === m} onChange={handleChange} />
                  {m === 'Card' ? 'Credit / Debit Card' : m === 'ACH' ? 'ACH / Direct Deposit' : m}
                </label>
              ))}
            </div>
            {formData.paymentMethod === 'Card' && (
              <p className="cca-info-note">For card payments, TBS will send you a secure payment link. Do not provide card numbers on this form.</p>
            )}

            {/* 05 ACH Banking Information */}
            {formData.paymentMethod === 'ACH' && (
              <>
                <div className="cca-section-label">05 — ACH Banking Information</div>
                <p className="cca-info-note">Submit banking details through an agreed secure channel. This does not authorize withdrawals — a separate ACH authorization is required.</p>
                <div className="cca-row">
                  <div className="cca-field">
                    <label>Bank Name</label>
                    <input name="bankName" type="text" placeholder="Bank name" value={formData.bankName} onChange={handleChange} />
                  </div>
                  <div className="cca-field">
                    <label>Account Holder Name</label>
                    <input name="accountHolderName" type="text" placeholder="Name on account" value={formData.accountHolderName} onChange={handleChange} />
                  </div>
                </div>
                <div className="cca-row">
                  <div className="cca-field">
                    <label>ABA Routing Number</label>
                    <input name="abaRouting" type="text" placeholder="9-digit routing number" value={formData.abaRouting} onChange={handleChange} maxLength={9} />
                  </div>
                  <div className="cca-field">
                    <label>Account Number</label>
                    <input name="accountNumber" type="text" placeholder="Account number" value={formData.accountNumber} onChange={handleChange} />
                  </div>
                </div>
                <div className="cca-row">
                  <div className="cca-field">
                    <label>Account Type</label>
                    <select name="accountType" value={formData.accountType} onChange={handleChange}>
                      <option value="">Select</option>
                      <option value="Checking">Checking</option>
                      <option value="Savings">Savings</option>
                    </select>
                  </div>
                  <div className="cca-field">
                    <label>Bank Contact / Phone (optional)</label>
                    <input name="bankContact" type="text" placeholder="Contact name or phone" value={formData.bankContact} onChange={handleChange} />
                  </div>
                </div>
              </>
            )}

            {/* 06 Documentation */}
            <div className="cca-section-label">06 — Required Documentation</div>
            <div className="cca-field">
              <label>IRS Form W-9 <span style={{ fontWeight: 400, color: '#555' }}>(Optional — attach here or email separately)</span></label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setW9File(e.target.files[0] || null)}
              />
              {w9File && <span style={{ fontSize: 13, color: '#17365D', marginTop: 4 }}>✔ {w9File.name}</span>}
              <p className="cca-form-note" style={{ marginTop: 6 }}>
                You may attach your signed W-9 above, or email it separately to{' '}
                <a href="mailto:trafficandbarriersolutions.ap@gmail.com">trafficandbarriersolutions.ap@gmail.com</a>.
              </p>
            </div>

            {/* 07 Agreement */}
            <div className="cca-section-label">07 — Authorized Representative</div>
            <p className="cca-form-note" style={{ marginTop: 0 }}>
              By submitting, you certify the information is accurate, authorize TBS to contact the listed trade references, and confirm you are authorized to accept these payment terms on behalf of the company.
            </p>
            <div className="cca-row">
              <div className="cca-field">
                <label>Printed Name</label>
                <input name="authorizedRepName" type="text" placeholder="Full legal name" value={formData.authorizedRepName} onChange={handleChange} />
              </div>
              <div className="cca-field">
                <label>Title</label>
                <input name="authorizedRepTitle" type="text" placeholder="e.g. Owner, CFO" value={formData.authorizedRepTitle} onChange={handleChange} />
              </div>
            </div>

            <div style={{ margin: '16px 0 4px' }}>
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                onChange={() => setErrors(prev => ({ ...prev, recaptcha: '' }))}
              />
              {errors.recaptcha && <span className="cca-error">{errors.recaptcha}</span>}
            </div>

            <button type="submit" className="cca-submit-btn" disabled={isSubmitting}>
              {isSubmitting
                ? <span className="cca-spinner-wrap"><span className="cca-spinner" /> Submitting...</span>
                : 'Submit Application'}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import Header from '../components/Header';
import Footer from '../components/Footer';

const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

const INITIAL = {
  vendorName: '',
  vendorEmail: '',
  vendorPhone: '',
  invoiceNumber: '',
  invoiceDate: '',
  dueDate: '',
  amount: '',
  description: '',
};

const ErrorText = ({ children }) =>
  children ? <div style={{ color: '#dc3545', fontSize: 13, marginTop: 4 }}>{children}</div> : null;

const VendorInvoicePage = () => {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const recaptchaRef = useRef(null);
  const widgetIdRef = useRef(null);

  // Load reCAPTCHA script
  useEffect(() => {
    if (document.getElementById('recaptcha-script')) return;
    const script = document.createElement('script');
    script.id = 'recaptcha-script';
    script.src = 'https://www.google.com/recaptcha/api.js?onload=onRecaptchaLoad&render=explicit';
    script.async = true;
    script.defer = true;
    window.onRecaptchaLoad = () => {
      if (recaptchaRef.current && widgetIdRef.current === null) {
        widgetIdRef.current = window.grecaptcha.render(recaptchaRef.current, { sitekey: SITE_KEY });
      }
    };
    document.head.appendChild(script);
    return () => { delete window.onRecaptchaLoad; };
  }, []);

  const update = (field, value) => {
    setForm((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.vendorName.trim()) e.vendorName = 'Required.';
    if (!form.vendorEmail.trim()) e.vendorEmail = 'Required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.vendorEmail)) e.vendorEmail = 'Invalid email.';
    if (!form.amount) e.amount = 'Required.';
    else if (isNaN(Number(form.amount)) || Number(form.amount) <= 0) e.amount = 'Must be a positive number.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const recaptchaToken = widgetIdRef.current !== null
      ? window.grecaptcha?.getResponse(widgetIdRef.current)
      : window.grecaptcha?.getResponse();

    if (!recaptchaToken) {
      toast.error('Please complete the reCAPTCHA.');
      return;
    }

    setSubmitting(true);
    const loading = toast.loading('Submitting...');
    try {
      await axios.post('/vendor-invoice/submit', { ...form, recaptchaToken });
      toast.dismiss(loading);
      toast.success('Invoice submitted successfully!');
      setSubmitted(true);
    } catch (err) {
      toast.dismiss(loading);
      toast.error(err.response?.data?.error || 'Submission failed. Please try again.');
      window.grecaptcha?.reset(widgetIdRef.current);
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = { display: 'block', width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 6, border: '1px solid #ccc', fontSize: 14, boxSizing: 'border-box' };
  const labelStyle = { display: 'block', fontWeight: 600, fontSize: 14, marginBottom: 2 };

  return (
    <div>
      <Header />
      <main style={{ maxWidth: 640, margin: '60px auto', padding: '0 20px 60px' }}>
        <h1 style={{ marginBottom: 6 }}>Submit a Vendor Invoice</h1>
        <p style={{ color: '#555', marginBottom: 24 }}>
          Use this form to submit an invoice to Traffic &amp; Barrier Solutions, LLC. You can also download our billing information below.
        </p>

        {/* TBS Billing Info PDF Download */}
        <div style={{ background: '#fffbeb', border: '1px solid #f5d87e', borderRadius: 8, padding: 16, marginBottom: 28 }}>
          <strong>📄 TBS Billing Information</strong>
          <p style={{ margin: '6px 0 12px', fontSize: 14, color: '#555' }}>
            Download our billing details (remit-to address, EIN, etc.) to include on your invoice.
          </p>
          <a
            href="https://tbs-server.onrender.com/public/TBSPDF7.svg"
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-block', padding: '10px 20px', background: '#efad76', borderRadius: 6, fontWeight: 'bold', textDecoration: 'none', color: '#000', fontSize: 14 }}
          >
            Download TBS Billing Info (PDF)
          </a>
        </div>

        {submitted ? (
          <div style={{ padding: 24, background: '#f0fdf4', borderRadius: 8, border: '1px solid #86efac' }}>
            <strong>✅ Invoice submitted successfully!</strong>
            <p style={{ marginTop: 8, color: '#555' }}>
              Our team has been notified and will review your invoice. You'll be contacted at <strong>{form.vendorEmail}</strong> if we need anything.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <label>
                <span style={labelStyle}>Vendor / Company Name *</span>
                <input value={form.vendorName} onChange={(e) => update('vendorName', e.target.value)} style={inputStyle} />
                <ErrorText>{errors.vendorName}</ErrorText>
              </label>
              <label>
                <span style={labelStyle}>Email Address *</span>
                <input type="email" value={form.vendorEmail} onChange={(e) => update('vendorEmail', e.target.value)} style={inputStyle} />
                <ErrorText>{errors.vendorEmail}</ErrorText>
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <label>
                <span style={labelStyle}>Phone Number</span>
                <input type="tel" value={form.vendorPhone} onChange={(e) => update('vendorPhone', e.target.value)} style={inputStyle} />
              </label>
              <label>
                <span style={labelStyle}>Invoice Number</span>
                <input value={form.invoiceNumber} onChange={(e) => update('invoiceNumber', e.target.value)} style={inputStyle} />
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <label>
                <span style={labelStyle}>Invoice Date</span>
                <input type="date" value={form.invoiceDate} onChange={(e) => update('invoiceDate', e.target.value)} style={inputStyle} />
              </label>
              <label>
                <span style={labelStyle}>Due Date</span>
                <input type="date" value={form.dueDate} onChange={(e) => update('dueDate', e.target.value)} style={inputStyle} />
              </label>
              <label>
                <span style={labelStyle}>Amount ($) *</span>
                <input type="number" min="0.01" step="0.01" value={form.amount} onChange={(e) => update('amount', e.target.value)} style={inputStyle} />
                <ErrorText>{errors.amount}</ErrorText>
              </label>
            </div>

            <label>
              <span style={labelStyle}>Description / Services Rendered</span>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                style={{ ...inputStyle, resize: 'vertical' }}
                placeholder="Describe the services or goods being invoiced..."
              />
            </label>

            {/* reCAPTCHA */}
            <div>
              <div ref={recaptchaRef} />
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{ padding: '12px 24px', background: '#efad76', border: 'none', borderRadius: 6, fontWeight: 'bold', fontSize: 15, cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? 'Submitting...' : 'Submit Invoice'}
            </button>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default VendorInvoicePage;

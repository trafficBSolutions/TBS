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

const MAX_FILE_MB = 10;

const ErrorText = ({ children }) =>
  children ? <div style={{ color: '#dc3545', fontSize: 13, marginTop: 4 }}>{children}</div> : null;

const VendorInvoicePage = () => {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [invoiceFile, setInvoiceFile] = useState(null);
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

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return setInvoiceFile(null);
    if (file.type !== 'application/pdf') {
      setErrors((p) => ({ ...p, invoiceFile: 'Only PDF files are accepted.' }));
      return setInvoiceFile(null);
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setErrors((p) => ({ ...p, invoiceFile: `File must be under ${MAX_FILE_MB}MB.` }));
      return setInvoiceFile(null);
    }
    setErrors((p) => ({ ...p, invoiceFile: '' }));
    setInvoiceFile(file);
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
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append('recaptchaToken', recaptchaToken);
      if (invoiceFile) fd.append('invoicePdf', invoiceFile);
      await axios.post('/vendor-invoice/submit', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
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
          Use this form to submit an invoice to Traffic &amp; Barrier Solutions, LLC.
        </p>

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

            <label>
              <span style={labelStyle}>Attach Invoice PDF</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                style={{ ...inputStyle, padding: '6px 10px', cursor: 'pointer' }}
              />
              {invoiceFile && (
                <div style={{ marginTop: 6, fontSize: 13, color: '#2d6a4f' }}>✅ {invoiceFile.name}</div>
              )}
              <ErrorText>{errors.invoiceFile}</ErrorText>
              <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>PDF only, max {MAX_FILE_MB}MB</div>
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

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const STATUS_COLORS = {
  pending:  { bg: '#fff3cd', color: '#856404' },
  approved: { bg: '#cff4fc', color: '#055160' },
  paid:     { bg: '#d1e7dd', color: '#0a3622' },
  rejected: { bg: '#f8d7da', color: '#842029' },
};

const VendorInvoicesView = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    try {
      const { data } = await axios.get('/vendor-invoice/all');
      setRecords(data);
    } catch {
      toast.error('Failed to load vendor invoices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try {
      const { data } = await axios.patch(`/vendor-invoice/${id}/status`, { status });
      setRecords((prev) => prev.map((r) => (r._id === id ? data : r)));
      toast.success(`Marked as ${status}.`);
    } catch {
      toast.error('Failed to update status.');
    }
  };

  const filtered = filter === 'all' ? records : records.filter((r) => r.status === filter);
  const total = filtered.reduce((s, r) => s + (r.amount || 0), 0);

  if (loading) return <p style={{ padding: 20 }}>Loading vendor invoices...</p>;

  return (
    <div style={{ padding: '20px 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <h2 style={{ margin: 0 }}>Vendor Invoices</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          {['all', 'pending', 'approved', 'paid', 'rejected'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              style={{
                padding: '6px 14px', borderRadius: 20, border: 'none', cursor: 'pointer', fontWeight: filter === s ? 700 : 400,
                background: filter === s ? '#efad76' : '#f0f0f0', fontSize: 13,
              }}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p style={{ color: '#888' }}>No vendor invoices found.</p>
      ) : (
        <>
          <p style={{ marginBottom: 12, color: '#555', fontSize: 14 }}>
            Showing <strong>{filtered.length}</strong> record{filtered.length !== 1 ? 's' : ''} — Total: <strong>${total.toFixed(2)}</strong>
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map((r) => {
              const sc = STATUS_COLORS[r.status] || STATUS_COLORS.pending;
              return (
                <div key={r._id} style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 8, padding: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <strong style={{ fontSize: 16 }}>{r.vendorName}</strong>
                      <span style={{ marginLeft: 10, padding: '2px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600, background: sc.bg, color: sc.color }}>
                        {r.status}
                      </span>
                    </div>
                    <strong style={{ fontSize: 16, color: '#333' }}>${Number(r.amount).toFixed(2)}</strong>
                  </div>

                  <div style={{ marginTop: 8, fontSize: 13, color: '#555', display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
                    <span>📧 {r.vendorEmail}</span>
                    {r.vendorPhone && <span>📞 {r.vendorPhone}</span>}
                    {r.invoiceNumber && <span>Invoice #: {r.invoiceNumber}</span>}
                    {r.invoiceDate && <span>Date: {new Date(r.invoiceDate).toLocaleDateString()}</span>}
                    {r.dueDate && <span>Due: {new Date(r.dueDate).toLocaleDateString()}</span>}
                    <span>Submitted: {new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>

                  {r.description && (
                    <p style={{ margin: '8px 0 0', fontSize: 13, color: '#444', fontStyle: 'italic' }}>{r.description}</p>
                  )}

                  <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <a
                      href={`https://tbs-server.onrender.com/vendor-invoice/${r._id}/pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ padding: '6px 14px', background: '#17365D', color: '#fff', borderRadius: 6, fontSize: 13, textDecoration: 'none', fontWeight: 600 }}
                    >
                      View PDF
                    </a>
                    {['pending', 'approved', 'paid', 'rejected'].filter((s) => s !== r.status).map((s) => (
                      <button
                        key={s}
                        onClick={() => updateStatus(r._id, s)}
                        style={{ padding: '6px 14px', borderRadius: 6, border: '1px solid #ccc', background: '#f8f8f8', cursor: 'pointer', fontSize: 13 }}
                      >
                        Mark {s}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default VendorInvoicesView;

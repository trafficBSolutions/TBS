import React, { useState } from 'react';

const CustomerCreditApplicationsView = ({ appsList = [] }) => {
  const [expanded, setExpanded] = useState(null);

  if (appsList.length === 0) return <p>No credit applications submitted yet.</p>;

  return (
    <div className="job-info-list">
      {appsList.map((app) => {
        const isOpen = expanded === app._id;
        return (
          <div key={app._id} className="job-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <h4 className="job-company">{app.companyName}{app.dba ? ` DBA ${app.dba}` : ''}</h4>
                <p style={{ margin: '2px 0', fontSize: '0.9rem', color: '#555' }}>
                  <strong>Contact:</strong> {app.primaryContact}{app.primaryContactTitle ? ` — ${app.primaryContactTitle}` : ''}
                </p>
                <p style={{ margin: '2px 0', fontSize: '0.9rem', color: '#555' }}>
                  <strong>Email:</strong> {app.companyEmail} &nbsp;|&nbsp; <strong>Phone:</strong> {app.mainPhone || '—'}
                </p>
                <p style={{ margin: '2px 0', fontSize: '0.85rem', color: '#888' }}>
                  Submitted: {new Date(app.submittedAt).toLocaleString()}
                </p>
              </div>
              <button
                className="btn workorder-btn"
                style={{ padding: '5px 14px', fontSize: '12px' }}
                onClick={() => setExpanded(isOpen ? null : app._id)}
              >
                {isOpen ? 'Collapse' : 'View Details'}
              </button>
            </div>

            {isOpen && (
              <div style={{ marginTop: '14px', fontSize: '13px' }}>
                <Section title="01 — Company Information">
                  <Row label="Address" value={`${app.address || '—'}, ${app.city || '—'}, ${app.state || '—'} ${app.zip || '—'}`} />
                  <Row label="Business Type" value={app.businessType} />
                  <Row label="Years in Business" value={app.yearsInBusiness} />
                  <Row label="Contact Phone" value={app.primaryContactPhone} />
                  <Row label="Contact Email" value={app.primaryContactEmail} />
                </Section>

                <Section title="02 — Accounts Payable">
                  <Row label="AP Contact" value={app.apContactName} />
                  <Row label="Direct Phone" value={app.apDirectPhone} />
                  <Row label="Invoice Email" value={app.invoiceEmail} />
                  <Row label="Alternate Email" value={app.alternateEmail} />
                  <Row label="PO Required" value={app.poRequired} />
                  <Row label="Credit Limit Requested" value={app.creditLimit} />
                  <Row label="Billing Instructions" value={app.billingInstructions} />
                </Section>

                {(app.references || []).map((ref, i) => (
                  <Section key={i} title={`Trade Reference ${i + 1}`}>
                    <Row label="Company" value={ref.companyName} />
                    <Row label="Contact" value={ref.contactName} />
                    <Row label="Phone" value={ref.phone} />
                    <Row label="Email" value={ref.email} />
                  </Section>
                ))}

                <Section title="04 — Payment Method">
                  <Row label="Method" value={app.paymentMethod} />
                </Section>

                {app.paymentMethod === 'ACH' && (
                  <Section title="05 — ACH Banking">
                    <Row label="Bank Name" value={app.bankName} />
                    <Row label="Account Holder" value={app.accountHolderName} />
                    <Row label="ABA Routing" value={app.abaRouting} />
                    <Row label="Account Number" value={app.accountNumber} />
                    <Row label="Account Type" value={app.accountType} />
                    <Row label="Bank Contact" value={app.bankContact} />
                  </Section>
                )}

                <Section title="06 — Documentation">
                  <Row label="W-9 Attached" value={app.w9Attached ? 'Yes' : 'No'} />
                </Section>

                <Section title="07 — Authorized Representative">
                  <Row label="Name" value={app.authorizedRepName} />
                  <Row label="Title" value={app.authorizedRepTitle} />
                </Section>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const Section = ({ title, children }) => (
  <div style={{ marginBottom: '10px' }}>
    <div style={{ background: '#17365D', color: '#fff', padding: '5px 10px', borderRadius: '4px', fontWeight: 'bold', marginBottom: '4px' }}>{title}</div>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}><tbody>{children}</tbody></table>
  </div>
);

const Row = ({ label, value }) => (
  <tr>
    <td style={{ padding: '5px 8px', border: '1px solid #ddd', fontWeight: 'bold', width: '40%', background: '#f9f9f9' }}>{label}</td>
    <td style={{ padding: '5px 8px', border: '1px solid #ddd' }}>{value || '—'}</td>
  </tr>
);

export default CustomerCreditApplicationsView;

import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SignatureCanvas from 'react-signature-canvas';
import '../css/employee.css';
import '../css/trafficcontrol.css';

const POLICIES = [
  { policy: 'Daily Jobsite Safety Inspection', purpose: 'Verify proper work zone setup', priority: 'Critical' },
  { policy: 'Stop Work Authority', purpose: 'Prevent employees from working in unsafe conditions', priority: 'Critical' },
  { policy: 'Work Zone Photo Documentation', purpose: 'Preserve evidence of jobsite conditions', priority: 'Critical' },
  { policy: 'Accident and Incident Reporting', purpose: 'Document accidents and preserve evidence', priority: 'Critical' },
  { policy: 'Employee Certification Requirements', purpose: 'Prevent unqualified employees from performing work', priority: 'Critical' },
  { policy: 'Company Vehicle Safety', purpose: 'Reduce vehicle accidents and claims', priority: 'Critical' },
  { policy: 'Customer Safety Responsibilities', purpose: 'Establish contractor responsibilities', priority: 'Critical' },
  { policy: 'Cell Phone and Distraction Policy', purpose: 'Prevent distracted flagging and driving', priority: 'High' },
  { policy: 'PPE Requirements', purpose: 'Ensure proper protective equipment', priority: 'High' },
  { policy: 'Weather and Environmental Safety', purpose: 'Prevent weather-related injuries', priority: 'High' },
  { policy: 'Equipment Inspection Policy', purpose: 'Prevent equipment-related accidents', priority: 'High' },
  { policy: 'Weekly Safety Meetings', purpose: 'Reinforce employee training', priority: 'High' },
  { policy: 'Near-Miss Reporting', purpose: 'Identify hazards before accidents occur', priority: 'High' },
  { policy: 'Safety Violation and Retraining', purpose: 'Address repeated unsafe behavior', priority: 'High' },
  { policy: 'Fatigue Management', purpose: 'Reduce fatigue-related mistakes', priority: 'High' },
];

const TRAINING_ROTATION = [
  { week: 1, topic: 'MUTCD standards and work zone setup' },
  { week: 2, topic: 'Proper flagging procedures' },
  { week: 3, topic: 'PPE and employee visibility' },
  { week: 4, topic: 'Distracted driving and cell phone usage' },
  { week: 5, topic: 'Flagger positioning and escape routes' },
  { week: 6, topic: 'Accident and emergency response' },
  { week: 7, topic: 'Defensive driving and vehicle backing' },
  { week: 8, topic: 'Dealing with aggressive motorists' },
  { week: 9, topic: 'Equipment inspection and maintenance' },
  { week: 10, topic: 'Heat, cold, lightning and severe weather' },
  { week: 11, topic: 'Nighttime traffic control operations' },
  { week: 12, topic: 'Hazard identification and near-miss reporting' },
];

const SECTIONS = [
  { num: 1, label: 'Section 1 – Company-Wide Safety Policies' },
  { num: 2, label: 'Section 2 – Daily Jobsite Safety Inspection' },
  { num: 3, label: 'Section 3 – Stop Work Authority' },
  { num: 4, label: 'Section 4 – Jobsite Photo Documentation' },
  { num: 5, label: 'Section 5 – Employee Certification & Training' },
  { num: 6, label: 'Section 6 – Weekly Safety Meetings' },
  { num: 7, label: 'Section 7 – Accident & Incident Reporting' },
  { num: 8, label: 'Section 8 – Company Vehicle Safety' },
  { num: 9, label: 'Section 9 – Safety Violation Classification' },
];

const tdStyle = { padding: '8px 12px', border: '1px solid #ddd', fontSize: '0.95rem' };
const thStyle = { ...tdStyle, background: '#1e3a8a', color: '#fff', fontWeight: 'bold' };

const SafetyProgramAcknowledgment = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    safetyChecks: Object.fromEntries(SECTIONS.map(s => [s.num, false])),
    anyResponse: '',
  });
  const [meetingEmployees, setMeetingEmployees] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const fromKiosk = new URLSearchParams(location.search).get('from') === 'kiosk';
  const sigCanvas = useRef();

  useEffect(() => {
    // Fetch who is currently clocked in as Meeting
    fetch('https://tbs-server.onrender.com/timeclock/status')
      .then(r => r.json())
      .then(data => {
        const meeting = (Array.isArray(data) ? data : []).filter(r => r.purpose === 'Meeting');
        setMeetingEmployees(meeting);

        // If coming from kiosk, auto-select the pending employee
        if (fromKiosk) {
          const pending = JSON.parse(localStorage.getItem('tbs_kiosk_clockout_pending') || 'null');
          if (pending?.employeeName) {
            const parts = pending.employeeName.trim().split(' ');
            setFormData(prev => ({ ...prev, firstName: parts[0] || '', lastName: parts.slice(1).join(' ') || '' }));
          }
        }
      })
      .catch(() => {});
  }, [fromKiosk]);

  const toggleCheck = (num, val) =>
    setFormData(prev => ({ ...prev, safetyChecks: { ...prev.safetyChecks, [num]: val } }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setMessage('Please enter your first and last name.');
      return;
    }
    if (!Object.values(formData.safetyChecks).every(Boolean)) {
      setMessage('Please check all sections to confirm you have read each one.');
      return;
    }
    if (sigCanvas.current.isEmpty()) {
      setMessage('Please provide your signature.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('https://tbs-server.onrender.com/api/safety-program-acknowledgment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          safetyChecks: formData.safetyChecks,
          anyResponse: formData.anyResponse,
          signature: sigCanvas.current.toDataURL(),
          signedAt: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        setMessage('✅ Acknowledgment submitted! Clocking you out...');

        // Complete the pending clock-out
        const pending = JSON.parse(localStorage.getItem('tbs_kiosk_clockout_pending') || 'null');
        if (pending?.pin) {
          try {
            await fetch('https://tbs-server.onrender.com/timeclock/punch', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ pin: pending.pin }),
            });
            localStorage.removeItem('tbs_kiosk_clockout_pending');
            setMessage('✅ Signed and clocked out successfully!');
          } catch {
            setMessage('✅ Form submitted. Please return to the dashboard to clock out.');
          }
        }

        setTimeout(() => navigate('/employee-dashboard'), 2500);
      } else {
        setMessage('Submission failed. Please try again.');
      }
    } catch {
      setMessage('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <Header activePage="/employee-dashboard" />
      <main className="control-main">
        <div className="control-container">

          {/* Header */}
          {fromKiosk && (
            <div style={{ background: '#fff3cd', border: '1px solid #ffc107', borderRadius: '8px', padding: '14px 18px', marginBottom: '1rem' }}>
              <p style={{ color: '#856404', fontWeight: 'bold', margin: 0 }}>⚠️ You must sign this form before you can clock out of your Meeting. After submitting, return to the dashboard to complete your clock-out.</p>
            </div>
          )}
          <section className="company-input">
            <h2 className="control-app-box">TBS Safety &amp; Risk Management Program – 2027</h2>
            <p className="traffic-description">
              <b>Traffic &amp; Barrier Solutions, LLC</b><br />
              <b>Effective Date:</b> January 1, 2027 &nbsp;|&nbsp; <b>Document Date:</b> {new Date().toLocaleDateString()}
            </p>
            <p className="traffic-description">
              This document establishes the TBS Safety and Risk Management Program. All employees are required to read,
              understand, and acknowledge each section below before beginning or continuing work assignments.
            </p>
          </section>

          {/* Section 1 – Policies Table */}
          <section className="company-input">
            <h3 className="first-control-label-name">1. Company-Wide Safety Policies</h3>
            <p className="traffic-description">
              The following written policies are established as part of the TBS Safety and Risk Management Program.
              All employees are required to follow these policies at all times.
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                <thead>
                  <tr>
                    <th style={thStyle}>Safety Policy</th>
                    <th style={thStyle}>Purpose</th>
                    <th style={thStyle}>Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {POLICIES.map((p, i) => (
                    <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#fdf6ee' }}>
                      <td style={tdStyle}>{p.policy}</td>
                      <td style={tdStyle}>{p.purpose}</td>
                      <td style={{ ...tdStyle, color: p.priority === 'Critical' ? '#c0392b' : '#856404', fontWeight: 'bold' }}>{p.priority}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 2 – Daily Inspection */}
          <section className="emailphone-control-input">
            <h3 className="first-control-label-name">2. Daily Jobsite Safety Inspection</h3>
            <p className="traffic-description">
              A Pre-Work Safety Inspection must be completed by the crew leader or foreman <strong>before operations begin</strong> on every job.
              The inspection covers employee safety, traffic control setup, and environmental conditions.
            </p>
            <p className="traffic-description">
              A failed critical safety item prevents work from being authorized until the hazard is corrected.
              Inspections must be documented and submitted through the TBS system.
            </p>
            <p className="traffic-description">
              <strong>Employee responsibility:</strong> All employees must cooperate with the pre-work inspection, report any
              deficiencies they observe, and not begin work until the foreman has confirmed the inspection is complete.
            </p>
          </section>

          {/* Section 3 – Stop Work Authority */}
          <section className="address-controler-container">
            <h3 className="first-control-label-name">3. Stop Work Authority Policy</h3>
            <div style={{ background: '#fff9f0', border: '2px solid #efad76', borderRadius: '8px', padding: '1.25rem' }}>
              <p className="traffic-description">
                Traffic &amp; Barrier Solutions, LLC authorizes <strong>all employees</strong> to initiate or request the safe suspension
                of any operation when they reasonably believe that a condition presents a danger to employees, contractors,
                motorists, pedestrians, or the general public.
              </p>
              <p className="traffic-description">
                Employees shall promptly notify their supervisor of the unsafe condition and follow established procedures
                to secure the work zone without creating additional hazards.
              </p>
              <p className="traffic-description">
                Operations shall not resume until the condition has been evaluated, appropriate corrective measures have been
                implemented, and an authorized supervisor has approved the resumption of work.
              </p>
              <p className="traffic-description">
                <strong>No employee shall be disciplined, retaliated against, or otherwise penalized</strong> for reporting a safety
                concern or exercising Stop Work Authority in good faith.
              </p>
              <p className="traffic-description">
                Customer instructions, production schedules, and financial considerations shall not supersede applicable safety requirements.
              </p>
            </div>
            <p className="traffic-description" style={{ marginTop: '1rem' }}>
              Examples of conditions that may warrant Stop Work Authority: inadequate sight distance, aggressive motorists,
              missing safety equipment, lightning, poor visibility, insufficient personnel, unauthorized lane closures,
              and unsafe instructions from a customer.
            </p>
          </section>

          {/* Section 4 – Photo Documentation */}
          <section className="location-control-container">
            <h3 className="first-control-label-name">4. Mandatory Jobsite Photo Documentation</h3>
            <p className="traffic-description">
              Employees are required to upload photographs at the following points, where it is safe to do so:
            </p>
            <ul className="traffic-description" style={{ paddingLeft: '1.5rem' }}>
              <li>Before work begins (advance warning signs, tapers, flagger stations, equipment placement)</li>
              <li>When the traffic control configuration changes</li>
              <li>When work is completed</li>
            </ul>
            <p className="traffic-description">
              Each photograph is associated with the job ID, employee, date, server timestamp, and project address.
              Original photographs are preserved and an audit history is maintained.
            </p>
            <p className="traffic-description">
              <strong>Safety rule:</strong> Employees must never enter an active travel lane or become distracted from flagging
              duties to take pictures.
            </p>
          </section>

          {/* Section 5 – Certifications */}
          <section className="message-control-container">
            <h3 className="first-control-label-name">5. Employee Certification &amp; Training Requirements</h3>
            <p className="traffic-description">
              Employees may only be assigned duties for which they hold current, valid qualifications. The following are tracked
              and must remain current at all times:
            </p>
            <ul className="traffic-description" style={{ paddingLeft: '1.5rem' }}>
              <li>Flagger certification (applicable state)</li>
              <li>Valid driver's license and driving record (for driving positions)</li>
              <li>Safety orientation and MUTCD training</li>
              <li>Equipment-specific training</li>
              <li>Handbook and safety program acknowledgments</li>
              <li>Corrective or refresher training when required</li>
            </ul>
            <p className="traffic-description">
              Employees will receive expiration notifications at 60, 30, 14, and 7 days before a certification expires.
              Employees with expired certifications will be restricted from applicable assignments until recertified.
            </p>
          </section>

          {/* Section 6 – Weekly Safety Meetings */}
          <section className="company-input">
            <h3 className="first-control-label-name">6. Weekly Mandatory Safety Meetings</h3>
            <p className="traffic-description">
              A 10–15 minute paid safety meeting is held every Monday morning. Attendance is mandatory. Employees must
              provide an electronic acknowledgment of the topics covered.
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                <thead>
                  <tr>
                    <th style={{ ...thStyle, width: '80px' }}>Week</th>
                    <th style={thStyle}>Safety Topic</th>
                  </tr>
                </thead>
                <tbody>
                  {TRAINING_ROTATION.map((r, i) => (
                    <tr key={r.week} style={{ background: i % 2 === 0 ? '#fff' : '#fdf6ee' }}>
                      <td style={{ ...tdStyle, textAlign: 'center', fontWeight: 'bold' }}>{r.week}</td>
                      <td style={tdStyle}>{r.topic}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="traffic-description" style={{ marginTop: '1rem' }}>
              An employee's signature acknowledges participation but does not replace actual instruction or verification
              that the employee understands the material.
            </p>
          </section>

          {/* Section 7 – Incident Reporting */}
          <section className="emailphone-control-input">
            <h3 className="first-control-label-name">7. Accident &amp; Incident Reporting</h3>
            <p className="traffic-description">
              All of the following must be reported immediately and documented within 24 hours:
            </p>
            <ul className="traffic-description" style={{ paddingLeft: '1.5rem' }}>
              <li>Employee injuries (falls, heat illness, struck-by injuries)</li>
              <li>Vehicle accidents involving company trucks</li>
              <li>Public accidents within a work zone</li>
              <li>Property damage</li>
              <li>Near misses (vehicle nearly striking a flagger)</li>
              <li>Work zone intrusions (vehicle entering a closed lane)</li>
              <li>Equipment failures</li>
              <li>Motorist aggression or threats</li>
              <li>Unsafe customer instructions</li>
            </ul>
            <p className="traffic-description">
              <strong>No employee will be discouraged or penalized for reporting an injury, near miss, or safety concern,
              even if the incident appears minor.</strong>
            </p>
          </section>

          {/* Section 8 – Vehicle Safety */}
          <section className="address-controler-container">
            <h3 className="first-control-label-name">8. Company Vehicle Safety Program</h3>
            <p className="traffic-description">
              All employees who operate company vehicles must complete a daily vehicle inspection before leaving the shop.
              The inspection covers tires, lights, emergency warning lights, mirrors, windshield, brakes, steering,
              cargo securement, first aid kit, and fire extinguisher.
            </p>
            <p className="traffic-description">Additional vehicle policies:</p>
            <ul className="traffic-description" style={{ paddingLeft: '1.5rem' }}>
              <li>Seat belts must be worn at all times</li>
              <li>No speeding or distracted driving</li>
              <li>No unauthorized passengers</li>
              <li>Safe backing procedures must be followed</li>
              <li>Vehicle defects must be reported immediately</li>
              <li>Personal use of company vehicles is prohibited unless specifically authorized</li>
              <li>Employees are personally responsible for traffic citations incurred during vehicle operation</li>
            </ul>
          </section>

          {/* Section 9 – Violation Classification */}
          <section className="location-control-container">
            <h3 className="first-control-label-name">9. Safety Violation Classification System</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                <thead>
                  <tr>
                    <th style={thStyle}>Level</th>
                    <th style={thStyle}>Examples</th>
                    <th style={thStyle}>Potential Action</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { level: 'Level 1 – Minor', examples: 'Incomplete paperwork, minor procedural errors', action: 'Coaching' },
                    { level: 'Level 2 – Serious', examples: 'Improper PPE, unauthorized phone use while flagging', action: 'Written warning and retraining' },
                    { level: 'Level 3 – Critical', examples: 'Abandoning a flagger station, reckless driving, knowingly unsafe setup', action: 'Removal from affected duties and investigation' },
                    { level: 'Level 4 – Gross Misconduct', examples: 'Intentional falsification of safety records, deliberate endangerment', action: 'Investigation and possible termination' },
                  ].map((row, i) => (
                    <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#fdf6ee' }}>
                      <td style={{ ...tdStyle, fontWeight: 'bold' }}>{row.level}</td>
                      <td style={tdStyle}>{row.examples}</td>
                      <td style={tdStyle}>{row.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="traffic-description" style={{ marginTop: '1rem' }}>
              Discipline will be consistently applied to unsafe conduct. It will never be applied to the act of reporting
              an injury, near miss, or safety concern. Supervisors and managers are also held accountable when they
              knowingly authorize unsafe operations.
            </p>
          </section>

          {/* Acknowledgment Form */}
          <section className="company-input" style={{ border: '2px solid #efad76', borderRadius: '8px', padding: '1.5rem', marginTop: '2rem' }}>
            <h2 className="control-app-box" style={{ textAlign: 'center' }}>TRAFFIC &amp; BARRIER SOLUTIONS, LLC</h2>
            <h3 className="first-control-label-name" style={{ textAlign: 'center' }}>
              SAFETY &amp; RISK MANAGEMENT PROGRAM – 2027<br />EMPLOYEE ACKNOWLEDGMENT
            </h3>
            <p className="traffic-description" style={{ textAlign: 'center' }}>
              <em>Date: {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</em>
            </p>

            <p className="traffic-description">
              <strong>BY SIGNING BELOW, I ACKNOWLEDGE AND AGREE TO ALL OF THE FOLLOWING:</strong>
            </p>
            <ul className="traffic-description" style={{ paddingLeft: '1.5rem' }}>
              <li>I have received and read the TBS Safety &amp; Risk Management Program – 2027.</li>
              <li>I understand the safety policies, inspection requirements, and reporting obligations described above.</li>
              <li>I understand and will comply with the Stop Work Authority policy.</li>
              <li>I understand that I may report safety concerns, injuries, and near misses without retaliation.</li>
              <li>I will complete required daily inspections, photo documentation, and safety meeting acknowledgments.</li>
              <li>I understand the safety violation classification system and the consequences of violations.</li>
              <li>I will maintain current certifications required for my assigned duties.</li>
              <li>I understand that failure to follow these policies may result in disciplinary action, up to and including termination.</li>
            </ul>

            {/* Section checkboxes */}
            <div style={{ background: '#fff9f0', border: '1px solid #efad76', borderRadius: '6px', padding: '1rem', marginTop: '1rem' }}>
              <p className="traffic-description"><strong>Check each box to confirm you have read and understood each section:</strong></p>
              {SECTIONS.map(({ num, label }) => (
                <label key={num} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', fontSize: '1rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.safetyChecks[num]}
                    onChange={(e) => toggleCheck(num, e.target.checked)}
                    style={{ width: '20px', height: '20px', flexShrink: 0 }}
                  />
                  I have read and understood {label}
                </label>
              ))}
            </div>

            {/* Optional response */}
            <div style={{ marginTop: '1.5rem' }}>
              <label className="first-control-label-name">Questions or Comments (Optional)</label>
              <textarea
                value={formData.anyResponse}
                onChange={(e) => setFormData({ ...formData, anyResponse: e.target.value })}
                placeholder="Enter any questions, concerns, or comments here"
                rows={3}
                style={{ width: '100%', padding: '10px', fontSize: '1rem', borderRadius: '5px', border: '1px solid #ccc', marginTop: '6px', resize: 'vertical' }}
              />
            </div>
          </section>

          {/* Signature form */}
          <form onSubmit={handleSubmit} className="control-container">
            <h2 className="control-app-box">Employee Signature</h2>

            <div className="company-input">
              <label className="first-control-label-name">Select Your Name</label>
              <select
                value={`${formData.firstName} ${formData.lastName}`.trim()}
                onChange={(e) => {
                  const parts = e.target.value.trim().split(' ');
                  setFormData(prev => ({ ...prev, firstName: parts[0] || '', lastName: parts.slice(1).join(' ') || '' }));
                }}
                disabled={fromKiosk && !!(formData.firstName)}
                style={{ width: '100%', padding: '12px', fontSize: '1.2rem', borderRadius: '5px', border: '1px solid #ccc', background: fromKiosk && formData.firstName ? '#f5f5f5' : '#fff' }}
              >
                <option value="">-- Select your name --</option>
                {meetingEmployees.map((r, i) => (
                  <option key={i} value={r.employeeName}>{r.employeeName}</option>
                ))}
              </select>
              {meetingEmployees.length === 0 && (
                <p style={{ color: '#856404', fontSize: '0.9rem', marginTop: '6px' }}>⚠️ No employees are currently clocked in as Meeting.</p>
              )}
            </div>

            <div className="address-controler-container">
              <label className="first-control-label-name">Signature</label>
              <div style={{ border: '2px solid #ccc', borderRadius: '5px', backgroundColor: '#fff' }}>
                <SignatureCanvas
                  ref={sigCanvas}
                  canvasProps={{
                    width: 500,
                    height: 200,
                    className: 'signature-canvas',
                    style: { width: '100%', height: '200px' },
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() => sigCanvas.current.clear()}
                style={{ marginTop: '10px', padding: '10px 20px', backgroundColor: '#e67e22', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '1rem' }}
              >
                Clear Signature
              </button>
            </div>

            {message && <div className="submission-control-message">{message}</div>}

            <div className="submit-control">
              <button
                type="submit"
                className="file-control-label"
                disabled={isSubmitting}
                style={{ width: 'auto', padding: '15px 40px' }}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Acknowledgment'}
              </button>
            </div>
          </form>

        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SafetyProgramAcknowledgment;

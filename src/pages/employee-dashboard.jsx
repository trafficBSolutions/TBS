import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header'
import Footer from '../components/Footer'
import images from '../utils/tbsImages';
import '../css/employee.css';
import '../css/kiosk.css';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import SignatureCanvas from 'react-signature-canvas';
import HandbookContent from '../components/HandbookContent';

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const [showTAImages, setShowTAImages] = useState(false);
  const [showCharts, setShowCharts] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [pin, setPin] = useState('');
  const [clockMsg, setClockMsg] = useState('');
  const [clockLoading, setClockLoading] = useState(false);
  const [ipAllowed, setIpAllowed] = useState(null);
  const [gpsAllowed, setGpsAllowed] = useState(null);
  const [usingGps, setUsingGps] = useState(false);
  const [detectedLocation, setDetectedLocation] = useState(null);
  const [weekData, setWeekData] = useState(null);
  const [weekLoading, setWeekLoading] = useState(false);
  const [pendingDisciplines, setPendingDisciplines] = useState([]);
  const [showDisciplineModal, setShowDisciplineModal] = useState(false);
  const [ackName, setAckName] = useState('');
  const [ackMsg, setAckMsg] = useState('');
  const [ackLoading, setAckLoading] = useState(false);
  const [currentDisciplineIndex, setCurrentDisciplineIndex] = useState(0);
  const [storedPin, setStoredPin] = useState('');
  const [storedPurpose, setStoredPurpose] = useState(undefined);
  const [empStatement, setEmpStatement] = useState('');
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [clockedInIds, setClockedInIds] = useState([]);
  const [clockPurpose, setClockPurpose] = useState('');
  const [scheduleMap, setScheduleMap] = useState({});
  const todayStandbySetRef = useRef(new Set()); // employeeIds who completed a Standby punch today
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const [onShopNetwork, setOnShopNetwork] = useState(null);
  const [pendingCount, setPendingCount] = useState(() => JSON.parse(localStorage.getItem('tbs_punch_queue') || '[]').length);
  const [showHandbook, setShowHandbook] = useState(false);
  const [handbookPersonName, setHandbookPersonName] = useState('');
  const [handbookScrolled, setHandbookScrolled] = useState(false);
  const sigCanvasRef = useRef(null);
  const handbookContentRef = useRef(null);

  const getPunchQueue = () => JSON.parse(localStorage.getItem('tbs_punch_queue') || '[]');
  const savePunchQueue = (queue) => { localStorage.setItem('tbs_punch_queue', JSON.stringify(queue)); setPendingCount(queue.length); };

  const syncOfflinePunches = async () => {
    const queue = getPunchQueue();
    if (queue.length === 0) return;
    const remaining = [];
    for (const punch of queue) {
      try { await axios.post('/timeclock/punch-offline', punch); }
      catch (err) { if (err.response?.status !== 409) remaining.push(punch); }
    }
    savePunchQueue(remaining);
  };

  const checkGpsLocation = () => {
    // GPS fallback disabled — clock-in requires shop WiFi only
    setGpsAllowed(false);
  };

  useEffect(() => {
    const checkShopNetwork = async () => {
      try {
        await axios.get('/timeclock/network-check');
        setOnShopNetwork(true);
        setIpAllowed(true);
        setDetectedLocation('North GA');
      } catch (err) {
        setOnShopNetwork(false);
        if (err.response?.status === 403) {
          setIpAllowed(false);
          checkGpsLocation();
        } else {
          setIpAllowed(true);
          setDetectedLocation('North GA');
        }
      }
    };
    checkShopNetwork();
    fetchEmployees();
    fetchClockedIn();
    fetchTodaySchedule();
    syncOfflinePunches();
    const interval = setInterval(() => { fetchClockedIn(); syncOfflinePunches(); checkShopNetwork(); }, 30000);
    return () => { clearInterval(interval); };
  }, []);

  const toMinutes = (t) => { if (!t) return 0; const [h, m] = t.split(':').map(Number); return h * 60 + m; };

  const fetchTodaySchedule = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const res = await axios.get(`/employee-schedule/${today}`);
      const map = {};
      (res.data.assignments || []).forEach(a => {
        map[a.employeeId] = { clockInTime: a.clockInTime, purpose: a.purpose, employeeName: a.employeeName };
      });
      setScheduleMap(map);
    } catch (e) { /* schedule optional */ }
  };

  const fetchEmployees = async () => {
    try {
      const res = await axios.get('/timeclock/employees');
      const all = [
        ...res.data.employees.map(e => ({ ...e, displayName: e.name }))
      ].filter(e => !e.terminated);
      setEmployees(all);
      localStorage.setItem('tbs_cached_employees', JSON.stringify(all));
    } catch (err) {
      const cached = localStorage.getItem('tbs_cached_employees');
      if (cached) setEmployees(JSON.parse(cached));
    }
  };

  const fetchClockedIn = async () => {
    try {
      const res = await axios.get('/timeclock/status');
      setClockedInIds(res.data.map(r => r.employeeId));
      localStorage.setItem('tbs_cached_status', JSON.stringify(res.data.map(r => r.employeeId)));
      // Refresh today's standby set
      const today = new Date().toISOString().split('T')[0];
      axios.get(`/timeclock/history?date=${today}`).then(h => {
        todayStandbySetRef.current = new Set(
          (h.data || []).filter(r => r.purpose === 'Standby' && r.clockOut).map(r => r.employeeId?.toString())
        );
      }).catch(() => {});
    } catch (err) {
      const cached = localStorage.getItem('tbs_cached_status');
      if (cached) setClockedInIds(JSON.parse(cached));
    }
  };

  const handlePunch = async () => {
    if (!pin.trim() || pin.length < 4) { setClockMsg('Enter your 4+ digit PIN'); return; }
    const isClockedIn = selectedEmployee && clockedInIds.includes(selectedEmployee._id);

    // Schedule enforcement
    if (!isClockedIn && selectedEmployee) {
      const sched = scheduleMap[selectedEmployee._id];
      if (sched) {
        if (!clockPurpose) setClockPurpose(sched.purpose);
      }
    }

    if (!isClockedIn && !clockPurpose) { setClockMsg('Please select your job purpose before clocking in'); return; }
    setClockLoading(true);
    setClockMsg('');

    if (!navigator.onLine) {
      const queue = getPunchQueue();
      queue.push({ pin, purpose: isClockedIn ? undefined : clockPurpose, timestamp: new Date().toISOString(), employeeName: selectedEmployee?.displayName || '' });
      savePunchQueue(queue);
      setClockMsg(`✅ ${selectedEmployee.displayName} punch saved offline — will sync when wifi returns`);
      setPin(''); setClockPurpose('');
      setClockLoading(false);
      setTimeout(() => { setSelectedEmployee(null); setClockMsg(''); }, 3000);
      return;
    }

    // If clocking out, check for work order requirements first
    if (isClockedIn) {
      try {
        const checkRes = await axios.get(`/timeclock/clockout-check/${selectedEmployee._id}`);
        if (!checkRes.data.allowed) {
          setClockLoading(false);
          const reason = checkRes.data.reason;
          localStorage.setItem('tbs_kiosk_clockout_pending', JSON.stringify({
            employeeId: selectedEmployee._id,
            employeeName: selectedEmployee.displayName,
            pin,
            reason
          }));
          if (reason === 'shop_work_order_required') {
            setClockMsg('⚠️ You must complete a Shop Work Order first. Redirecting...');
            setTimeout(() => navigate('/shop-work-order?from=kiosk'), 1500);
          } else if (reason === 'work_order_required') {
            setClockMsg('⚠️ You must complete a Work Order first. Redirecting...');
            setTimeout(() => navigate('/work-order?from=kiosk'), 1500);
          } else if (reason === 'delivery_work_order_required') {
            setClockMsg('⚠️ You must complete a Dirt/Rock Work Order first. Redirecting...');
            setTimeout(() => navigate('/dirt-rock-work-order?from=kiosk'), 1500);
          } else if (reason === 'safety_program_required') {
            setClockMsg('⚠️ You must sign the Safety & Risk Management Program first. Redirecting...');
            setTimeout(() => navigate('/employee-dashboard/safety-program-acknowledgment?from=kiosk'), 1500);
          }
          return;
        }
      } catch (checkErr) {
        if (checkErr.response) {
          setClockLoading(false);
          setClockMsg(checkErr.response?.data?.message || 'Error checking work order status. Try again.');
          return;
        }
      }
    }

    try {
      const punchPayload = { pin, purpose: isClockedIn ? undefined : clockPurpose };
      const punchUrl = '/timeclock/punch';
      const res = await axios.post(punchUrl, punchPayload);
      let msg = res.data.message;
      if (res.data.action === 'clocked_out' && res.data.record?.clockIn && res.data.record?.clockOut) {
        const mins = Math.round((new Date(res.data.record.clockOut) - new Date(res.data.record.clockIn)) / 60000);
        msg += ` — ${(mins / 60).toFixed(2)} hrs (${mins} min) this session`;
      }
      if (res.data.action === 'clocked_in' && selectedEmployee) {
        const sched = scheduleMap[selectedEmployee._id];
        if (sched) {
          const now = new Date();
          const nowMins = now.getHours() * 60 + now.getMinutes();
          // Skip late check when re-clocking in for a job after completing a Standby session
          const reClockAfterStandby = clockPurpose !== 'Standby' && (
            sched.purpose === 'Standby' || todayStandbySetRef.current.has(selectedEmployee._id?.toString())
          );
          if (!reClockAfterStandby && nowMins > toMinutes(sched.clockInTime) + 5) {
            msg += ' ⚠️ LATE';
            const today = now.toISOString().split('T')[0];
            axios.post('/employee-schedule/notify-late', {
              employeeName: sched.employeeName || selectedEmployee.displayName,
              scheduledTime: sched.clockInTime,
              date: today,
              actualClockIn: `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`
            }).catch(() => {});
          }
        }
      }
      setClockMsg(msg);
      setPin('');
      setClockPurpose('');
      fetchClockedIn();
      setTimeout(() => { setSelectedEmployee(null); setClockMsg(''); }, 5000);
    } catch (err) {
      const data = err.response?.data;
      if (!err.response) {
        const queue = getPunchQueue();
        queue.push({ pin, purpose: isClockedIn ? undefined : clockPurpose, timestamp: new Date().toISOString(), employeeName: selectedEmployee?.displayName || '' });
        savePunchQueue(queue);
        setClockMsg(`✅ Saved offline — will sync when wifi returns`);
        setPin(''); setClockPurpose('');
        setTimeout(() => { setSelectedEmployee(null); setClockMsg(''); }, 3000);
      } else if (data?.action === 'discipline_required') {
        setPendingDisciplines(data.disciplines);
        setStoredPin(pin);
        setCurrentDisciplineIndex(0);
        setShowDisciplineModal(true);
        setClockMsg('');
        // preserve purpose so the retry punch after acknowledging doesn't lose it
        setStoredPurpose(isClockedIn ? undefined : clockPurpose);
      } else if (data?.action === 'handbook_required') {
        setHandbookPersonName(data.personName);
        setShowHandbook(true);
        setHandbookScrolled(false);
        setClockMsg('');
      } else {
        setClockMsg(data?.message || 'Failed to punch. Try again.');
      }
    } finally {
      setClockLoading(false);
    }
  };

  const handleViewWeek = async () => {
    if (!pin.trim() || pin.length < 4) { setClockMsg('Enter your PIN first to view hours'); return; }
    setWeekLoading(true); setClockMsg('');
    try {
      const res = await axios.get(`/timeclock/my-week?pin=${pin}`);
      setWeekData(res.data);
    } catch (err) {
      setClockMsg(err.response?.data?.message || 'Invalid PIN');
      setWeekData(null);
    } finally { setWeekLoading(false); }
  };

  const handleAcknowledge = async () => {
    if (!ackName.trim()) { setAckMsg('You must type your full name to acknowledge.'); return; }
    const discipline = pendingDisciplines[currentDisciplineIndex];
    setAckLoading(true);
    setAckMsg('');
    try {
      const res = await axios.post('/timeclock/acknowledge-discipline', {
        pin: storedPin,
        disciplineId: discipline._id,
        typedName: ackName,
        employeeStatement: empStatement
      });
      if (res.data.remainingCount > 0) {
        setPendingDisciplines(res.data.remaining);
        setCurrentDisciplineIndex(0);
        setAckName('');
        setEmpStatement('');
        setAckMsg('Acknowledged. Please review the next disciplinary action.');
      } else {
        // All acknowledged - retry punch
        setShowDisciplineModal(false);
        setPendingDisciplines([]);
        setAckName('');
        setEmpStatement('');
        setAckMsg('');
        try {
          const retryUrl = '/timeclock/punch';
          const retryPayload = { pin: storedPin, purpose: storedPurpose };
          const punchRes = await axios.post(retryUrl, retryPayload);
          let msg = punchRes.data.message;
          if (punchRes.data.action === 'clocked_out' && punchRes.data.record?.clockIn && punchRes.data.record?.clockOut) {
            const mins = Math.round((new Date(punchRes.data.record.clockOut) - new Date(punchRes.data.record.clockIn)) / 60000);
            msg += ` — ${(mins / 60).toFixed(2)} hrs (${mins} min) this session`;
          }
          setClockMsg(msg);
        } catch (e) {
          setClockMsg(e.response?.data?.message || 'Please try punching in/out again.');
        }
        setStoredPin('');
        setStoredPurpose(undefined);
      }
    } catch (err) {
      setAckMsg(err.response?.data?.message || 'Failed to acknowledge. Try again.');
    } finally {
      setAckLoading(false);
    }
  };

  return (
    <div>
        {!ipAllowed && <Header activePage="/employee-dashboard" />}
    <main className="employee-main">
      <div className="employee-options">
        <h1 className="employee-title">Employee Dashboard</h1>

        {/* Time Clock */}
        <div className="time-clock-section" style={{background:'#1a1a2e',padding:'1.5rem',borderRadius:'12px',marginBottom:'1.5rem',textAlign:'center'}}>
          <h2 style={{color:'#fff',marginBottom:'0.75rem'}}>⏰ Time Clock</h2>
          <div style={{display:'flex',gap:'0.75rem',justifyContent:'center',marginBottom:'0.5rem',flexWrap:'wrap'}}>
            {onShopNetwork === null ? (
              <span style={{fontSize:'0.9rem',color:'#aaa',fontWeight:'bold'}}>⏳ Checking network...</span>
            ) : onShopNetwork ? (
              <span style={{fontSize:'0.9rem',color:'#4CAF50',fontWeight:'bold'}}>🏢 Connected to TBS Shop</span>
            ) : (
              <span style={{fontSize:'0.9rem',color:'#f44336',fontWeight:'bold'}}>⚠️ Not on TBS Shop WiFi</span>
            )}
            {pendingCount > 0 && <span style={{fontSize:'0.9rem',color:'#ff9800',fontWeight:'bold'}}>⏳ {pendingCount} punch{pendingCount > 1 ? 'es' : ''} pending sync</span>}
          </div>

          {/* Punch In/Out - disabled on mobile phones */}
          {isMobile ? (
            <div style={{background:'#fff3cd',border:'1px solid #ffc107',borderRadius:'8px',padding:'14px 18px',margin:'1rem 0',textAlign:'center'}}>
              <p style={{color:'#856404',fontSize:'1rem',margin:0,fontWeight:'bold'}}>📵 Clock in/out is not available on phones.</p>
              <p style={{color:'#856404',fontSize:'0.95rem',margin:'8px 0 0'}}>Please use the computer at the shop to clock in and out.</p>
            </div>
          ) : (
          <div className={`time-clock-punch-only${(ipAllowed === false && !gpsAllowed) ? ' ip-blocked' : ''}`}>
            <div style={{background:'#fff3cd',border:'1px solid #ffc107',borderRadius:'8px',padding:'14px 18px',marginBottom:'1rem',textAlign:'left'}}>
              <p style={{color:'#856404',fontSize:'1rem',margin:0,fontWeight:'bold'}}>⚠️ WARNING: You are NOT allowed to clock anyone else in or out or share your PIN with other employees. Doing so will be subjected to Disciplinary Action.</p>
              <p style={{color:'#856404',fontSize:'1rem',margin:'8px 0 0'}}>📶 You must be connected to the WIFI at the TBS Shop to clock in and out.</p>
              <p style={{color:'#856404',fontSize:'1rem',margin:'8px 0 0'}}>📞 Forgot your PIN? Call or Text Salvador: <a href="tel:+17066595468" style={{color:'#856404',fontWeight:'bold'}}>(706) 659-5468</a></p>
            </div>
            {ipAllowed === false && gpsAllowed === false && (
              <p style={{color:'#ff6b6b'}}>⚠️ You are not at the designated work location. Clock-in/out is disabled.</p>
            )}
            {ipAllowed === false && gpsAllowed === null && (
              <p style={{color:'#aaa'}}>📍 Checking your GPS location...</p>
            )}
            {(ipAllowed === true || gpsAllowed === true) && !selectedEmployee && (
              <div className="kiosk-employee-grid" style={{marginBottom:'1rem'}}>
                {detectedLocation && (
                  <p style={{width:'100%',textAlign:'center',color:'#4CAF50',fontWeight:'bold',marginBottom:'0.5rem',fontSize:'1rem'}}>
                    📍 {detectedLocation} — Showing {detectedLocation === 'South GA' ? 'all' : detectedLocation} employees
                  </p>
                )}
                {employees
                  .filter(emp => !detectedLocation || detectedLocation === 'South GA' || (emp.location || 'North GA') === detectedLocation)
                  .map(emp => {
                    const sched = scheduleMap[emp._id];
                    const now = new Date();
                    const nowMins = now.getHours() * 60 + now.getMinutes();
                    const scheduledMins = sched ? toMinutes(sched.clockInTime) : null;
                    const isLate = sched && !clockedInIds.includes(emp._id) && scheduledMins !== null && nowMins > scheduledMins + 5;
                    return (
                    <button
                      key={emp._id}
                      className={`kiosk-employee-card ${clockedInIds.includes(emp._id) ? 'clocked-in' : ''}`}
                      onClick={() => { setSelectedEmployee(emp); setPin(''); setClockPurpose(sched?.purpose || ''); setClockMsg(''); }}
                    >
                      <span className="kiosk-emp-name">{emp.displayName}</span>
                      <span className="kiosk-emp-position">{emp.position}</span>
                      {clockedInIds.includes(emp._id) && <span className="kiosk-status-badge">● Clocked In</span>}
                      {sched && !clockedInIds.includes(emp._id) && (
                        <span style={{ fontSize: '0.75rem', color: isLate ? '#f44336' : '#1565c0', fontWeight: 'bold', marginTop: '2px', display: 'block' }}>
                          {isLate ? '⚠️ LATE' : `⏰ ${sched.clockInTime}`}
                        </span>
                      )}
                    </button>
                    );
                  })}
              </div>
            )}
            {(ipAllowed === true || gpsAllowed === true) && selectedEmployee && (
              <div className="kiosk-punch-panel">
                {!clockMsg.includes('clocked') && !clockMsg.includes('✅') && (
                <button className="kiosk-back-btn" onClick={() => { setSelectedEmployee(null); setClockMsg(''); }}>
                  ← Back to Employees
                </button>
                )}
                <h2 style={{color:'#1a1a2e',margin:'1rem 0 0.25rem'}}>{selectedEmployee.displayName}</h2>
                <p style={{color:'#6b7280',fontSize:'2rem',margin:'0 0 0.5rem'}}>{selectedEmployee.position}</p>
                <p style={{fontSize:'2rem',fontWeight:600,marginBottom:'1rem'}}>
                  {clockedInIds.includes(selectedEmployee._id) ? '🟢 Currently Clocked In' : '⚪ Currently Clocked Out'}
                </p>
                {!clockedInIds.includes(selectedEmployee._id) && !clockMsg.includes('clocked') && !clockMsg.includes('✅') && (
                  <select
                    value={clockPurpose}
                    onChange={(e) => setClockPurpose(e.target.value)}
                    className="kiosk-pin-input"
                    style={{marginBottom:'0.75rem',padding:'0.6rem',fontSize:'2rem',borderRadius:'8px',border:'2px solid #ccc',width:'100%',maxWidth:'280px'}}
                  >
                    <option value="">-- Select Job Purpose --</option>
                    <option value="2 Man Crew">2 Man Crew</option>
                    <option value="3 Man Crew">3 Man Crew</option>
                    <option value="4 Man Crew">4 Man Crew</option>
                    <option value="Arrow Board/Message Board Job">Arrow Board/Message Board Job</option>
                    <option value="Delivery">Delivery</option>
                    <option value="Meeting">Meeting</option>
                    <option value="Emergency Job">Emergency Job</option>
                    <option value="Weekend Work">Weekend Work</option>
                    <option value="Shop Work">Shop Work</option>
                    <option value="Standby">Standby</option>
                    <option value="Drive Time">Drive Time</option>
                    <option value="Hydrovac">Hydrovac</option>
                  </select>
                )}
                <input
                  type="password"
                  inputMode="numeric"
                  placeholder="Enter PIN"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  maxLength={6}
                  onKeyDown={(e) => e.key === 'Enter' && handlePunch()}
                  className="kiosk-pin-input"
                  autoFocus
                  disabled={clockMsg.includes('clocked') || clockMsg.includes('✅')}
                />
                <button
                  onClick={handlePunch}
                  disabled={clockLoading || clockMsg.includes('clocked') || clockMsg.includes('✅')}
                  className="kiosk-punch-btn"
                >
                  {clockLoading ? '...' : clockedInIds.includes(selectedEmployee._id) ? 'Clock Out' : 'Clock In'}
                </button>
                {clockMsg && <p className={`kiosk-message ${clockMsg.includes('clocked') || clockMsg.includes('✅') ? 'success' : 'error'}`}>{clockMsg}</p>}
              </div>
            )}
            {ipAllowed === null && gpsAllowed === null && <p style={{color:'#aaa'}}>Checking location...</p>}
          </div>



          )}
          {!isMobile && <p className={`time-clock-phone-msg${(ipAllowed === false && !gpsAllowed) ? ' ip-blocked' : ''}`} style={{color:'#aaa',margin:'1rem 0'}}>⏰ Clock in/out is only available from the designated work location.</p>}

          {/* View Hours - available everywhere */}
          <div className="time-clock-view-hours">
            <input
              type="password"
              placeholder="Enter PIN to view hours"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              maxLength={6}
              className="time-clock-hours-pin"
              style={{padding:'0.5rem 1rem',fontSize:'1.1rem',borderRadius:'8px',border:'none',textAlign:'center',width:'180px',marginBottom:'0.5rem'}}
            />
            <button
              onClick={handleViewWeek}
              disabled={weekLoading}
              style={{marginTop:'0.5rem',padding:'0.4rem 1.2rem',fontSize:'0.95rem',borderRadius:'8px',background:'#2196F3',color:'#fff',border:'none',cursor:'pointer'}}
            >
              {weekLoading ? '...' : '📅 View My Weekly Hours'}
            </button>
          </div>
          {weekData && (
            <div style={{marginTop:'1rem',background:'#fff',borderRadius:'8px',padding:'1rem',textAlign:'left',color:'#333'}}>
              <div style={{textAlign:'center'}}><button onClick={() => { setWeekData(null); setPin(''); setSelectedEmployee(null); setClockMsg(''); }} style={{marginBottom:'1rem',padding:'0.85rem 2rem',fontSize:'1.3rem',borderRadius:'10px',background:'#1a1a2e',color:'#fff',border:'none',cursor:'pointer',fontWeight:'bold'}}>← Back to Employees</button></div>
              <h3 style={{margin:'0 0 0.5rem',fontSize:'1.1rem'}}>📅 {weekData.name} — Week: {weekData.weekStart} to {weekData.weekEnd}</h3>
              <p style={{fontSize:'1.1rem',fontWeight:'bold',color:'#1e3a8a',margin:'0 0 0.75rem'}}>Total: {weekData.totalHours} hrs ({weekData.totalMinutes} min)</p>
              <table style={{width:'100%',borderCollapse:'collapse',fontSize:'0.95rem'}}>
                <thead>
                  <tr style={{background:'#f2f2f2'}}>
                    <th style={{border:'1px solid #ddd',padding:'8px',textAlign:'left'}}>Day</th>
                    <th style={{border:'1px solid #ddd',padding:'8px',textAlign:'center'}}>In / Out</th>
                    <th style={{border:'1px solid #ddd',padding:'8px',textAlign:'center'}}>Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {['Saturday','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday'].map(day => (
                    <tr key={day} style={{background: weekData.days[day] ? '#f0fff0' : 'transparent'}}>
                      <td style={{border:'1px solid #ddd',padding:'8px',fontWeight:'bold'}}>{day}</td>
                      <td style={{border:'1px solid #ddd',padding:'8px',textAlign:'center',fontSize:'0.85rem'}}>
                        {weekData.days[day] ? weekData.days[day].records.map((r, i) => (
                          <div key={i}>
                            {new Date(r.clockIn).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}
                            {' → '}
                            {r.clockOut ? new Date(r.clockOut).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) : <span style={{color:'#4CAF50'}}>Still In</span>}
                          </div>
                        )) : '—'}
                      </td>
                      <td style={{border:'1px solid #ddd',padding:'8px',textAlign:'center'}}>
                        {weekData.days[day] ? weekData.days[day].records.map((r, i) => (
                          <div key={i}>{r.clockOut ? `${(r.minutes / 60).toFixed(2)} hrs` : <span style={{color:'#4CAF50'}}>active</span>}</div>
                        )) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Handbook Review Modal */}
        {showHandbook && (
          <div style={{position:'fixed',top:0,left:0,right:0,bottom:0,background:'rgba(0,0,0,0.85)',zIndex:9999,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem'}}>
            <div style={{background:'#fff',borderRadius:'12px',maxWidth:'700px',width:'100%',maxHeight:'90vh',display:'flex',flexDirection:'column',padding:'1.5rem'}}>
              <h2 style={{margin:'0 0 0.5rem',color:'#333'}}>📋 Employee Handbook Review</h2>
              <p style={{margin:'0 0 0.5rem',color:'#666'}}>{handbookPersonName}, you must read and sign the Employee Handbook before clocking out.</p>
              <div
                ref={handbookContentRef}
                onScroll={(e) => {
                  const { scrollTop, scrollHeight, clientHeight } = e.target;
                  if (scrollTop + clientHeight >= scrollHeight - 50) setHandbookScrolled(true);
                }}
                style={{flex:1,overflow:'auto',border:'1px solid #ddd',borderRadius:'8px',padding:'1rem',marginBottom:'1rem',fontSize:'0.85rem',lineHeight:1.6,maxHeight:'40vh'}}
              >
                <HandbookContent />
              </div>
              {!handbookScrolled && <p style={{color:'#e67e22',fontWeight:'bold',textAlign:'center'}}>⬇️ Please scroll through the entire handbook to sign</p>}
              {handbookScrolled && (
                <div>
                  <p style={{fontWeight:'bold',marginBottom:'0.5rem'}}>Sign below to acknowledge:</p>
                  <div style={{border:'2px solid #ccc',borderRadius:'8px',background:'#fafafa'}}>
                    <SignatureCanvas
                      ref={sigCanvasRef}
                      canvasProps={{width:600,height:150,style:{width:'100%',height:'150px'}}}
                    />
                  </div>
                  <div style={{display:'flex',gap:'0.5rem',marginTop:'0.75rem'}}>
                    <button onClick={() => sigCanvasRef.current?.clear()} style={{padding:'0.5rem 1rem',borderRadius:'6px',border:'1px solid #ccc',cursor:'pointer'}}>Clear</button>
                    <button
                      onClick={async () => {
                        if (!sigCanvasRef.current || sigCanvasRef.current.isEmpty()) { setClockMsg('Please provide your signature'); return; }
                        setClockLoading(true);
                        try {
                          const signature = sigCanvasRef.current.toDataURL();
                          await axios.post('/timeclock/acknowledge-handbook', { pin, signature });
                          setShowHandbook(false);
                          setClockMsg('✅ Handbook signed! Now clocking you out...');
                          const hbUrl = '/timeclock/punch';
                          const hbPayload = { pin };
                          const res = await axios.post(hbUrl, hbPayload);
                          setClockMsg(res.data.message);
                          setPin(''); setClockPurpose('');
                          fetchClockedIn();
                          setTimeout(() => { setSelectedEmployee(null); setClockMsg(''); }, 3000);
                        } catch (err) {
                          setClockMsg(err.response?.data?.message || 'Error signing handbook. Try again.');
                        } finally { setClockLoading(false); }
                      }}
                      disabled={clockLoading}
                      style={{padding:'0.5rem 1.5rem',borderRadius:'6px',background:'#4CAF50',color:'#fff',border:'none',cursor:'pointer',fontWeight:'bold'}}
                    >
                      {clockLoading ? 'Submitting...' : 'Sign & Clock Out'}
                    </button>
                    <button onClick={() => { setShowHandbook(false); setClockMsg(''); }} style={{padding:'0.5rem 1rem',borderRadius:'6px',border:'1px solid #ccc',cursor:'pointer'}}>Cancel</button>
                  </div>
                </div>
              )}
              {clockMsg && <p style={{color:'red',marginTop:'0.5rem'}}>{clockMsg}</p>}
            </div>
          </div>
        )}

        {/* Discipline Acknowledgment Modal */}
        {showDisciplineModal && pendingDisciplines.length > 0 && (
          <div style={{position:'fixed',top:0,left:0,right:0,bottom:0,background:'rgba(0,0,0,0.9)',zIndex:9999,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem',overflow:'auto'}}>
            <div style={{background:'#fff',borderRadius:'12px',padding:'2rem',maxWidth:'700px',width:'100%',maxHeight:'90vh',overflowY:'auto'}}>
              {/* Header */}
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',borderBottom:'3px solid #d32f2f',paddingBottom:'12px',marginBottom:'16px'}}>
                <h2 style={{color:'#d32f2f',margin:0,fontSize:'1.3rem'}}>EMPLOYEE DISCIPLINARY ACTION FORM</h2>
                <div style={{textAlign:'right',fontSize:'0.75rem',color:'#666'}}>
                  <div><strong>Traffic & Barrier Solutions, LLC</strong></div>
                  <div>721 N Wall St, Calhoun, GA 30701</div>
                </div>
              </div>

              <p style={{background:'#fff3cd',border:'1px solid #ffeaa7',borderRadius:'6px',padding:'10px',marginBottom:'16px',fontSize:'0.85rem',borderLeft:'4px solid #f39c12'}}>
                <strong>NOTICE:</strong> You must review this disciplinary action, write your statement, and sign below before you can clock in/out. ({currentDisciplineIndex + 1} of {pendingDisciplines.length})
              </p>

              {(() => {
                const d = pendingDisciplines[currentDisciplineIndex];
                return (
                  <>
                    {/* Employee Info Section */}
                    <div style={{background:'#f8f9fa',padding:'12px',borderRadius:'8px',borderLeft:'4px solid #d32f2f',marginBottom:'14px'}}>
                      <h4 style={{color:'#d32f2f',marginBottom:'8px',fontSize:'0.85rem',textTransform:'uppercase',borderBottom:'1px solid #ddd',paddingBottom:'4px'}}>Employee Information</h4>
                      <div style={{display:'flex',gap:'20px',flexWrap:'wrap'}}>
                        <div style={{flex:1}}>
                          <p style={{margin:'4px 0'}}><strong>Employee:</strong> {d.employeeName}</p>
                          <p style={{margin:'4px 0'}}><strong>Position:</strong> {d.position || 'N/A'}</p>
                        </div>
                        <div style={{flex:1}}>
                          <p style={{margin:'4px 0'}}><strong>Supervisor:</strong> {d.supervisorName}</p>
                          {d.issuedByName && <p style={{margin:'4px 0'}}><strong>Issued By:</strong> {d.issuedByName}</p>}
                        </div>
                      </div>
                    </div>

                    {/* Incident Details Section */}
                    <div style={{background:'#f8f9fa',padding:'12px',borderRadius:'8px',borderLeft:'4px solid #d32f2f',marginBottom:'14px'}}>
                      <h4 style={{color:'#d32f2f',marginBottom:'8px',fontSize:'0.85rem',textTransform:'uppercase',borderBottom:'1px solid #ddd',paddingBottom:'4px'}}>Incident Details</h4>
                      <div style={{display:'flex',gap:'20px',flexWrap:'wrap'}}>
                        <div style={{flex:1}}>
                          <p style={{margin:'4px 0'}}><strong>Date of Warning:</strong> {d.dateOfWarning ? new Date(d.dateOfWarning).toLocaleDateString() : 'N/A'}</p>
                          <p style={{margin:'4px 0'}}><strong>Date of Incident:</strong> {d.incidentDate ? new Date(d.incidentDate).toLocaleDateString() : 'N/A'}</p>
                          <p style={{margin:'4px 0'}}><strong>Time:</strong> {d.incidentTime || ''} {d.incidentPeriod || ''}</p>
                        </div>
                        <div style={{flex:1}}>
                          <p style={{margin:'4px 0'}}><strong>Place:</strong> {d.incidentPlace || 'N/A'}</p>
                        </div>
                      </div>
                      <p style={{margin:'8px 0 0'}}><strong>Violation(s):</strong> {(d.violationTypes || []).join(', ')}{d.otherViolationText ? ` — ${d.otherViolationText}` : ''}</p>
                    </div>

                    {/* Employer Statement Section */}
                    {d.employerStatement && (
                      <div style={{background:'#f8f9fa',padding:'12px',borderRadius:'8px',borderLeft:'4px solid #d32f2f',marginBottom:'14px'}}>
                        <h4 style={{color:'#d32f2f',marginBottom:'8px',fontSize:'0.85rem',textTransform:'uppercase',borderBottom:'1px solid #ddd',paddingBottom:'4px'}}>Employer / Supervisor Statement</h4>
                        <div style={{background:'#fff',border:'1px solid #ddd',borderRadius:'4px',padding:'10px',whiteSpace:'pre-wrap'}}>{d.employerStatement}</div>
                      </div>
                    )}

                    {/* Points Section */}
                    <div style={{background:'#f8f9fa',padding:'12px',borderRadius:'8px',borderLeft:'4px solid #d32f2f',marginBottom:'14px'}}>
                      <h4 style={{color:'#d32f2f',marginBottom:'8px',fontSize:'0.85rem',textTransform:'uppercase',borderBottom:'1px solid #ddd',paddingBottom:'4px'}}>Warning Decision & Points</h4>
                      <div style={{display:'flex',gap:'20px',flexWrap:'wrap'}}>
                        <div style={{flex:1}}>
                          <p style={{margin:'4px 0'}}><strong>Points Added:</strong> <span style={{fontSize:'1.1rem',fontWeight:'bold',color:'#d32f2f'}}>{(d.points || 0).toFixed(2)}</span></p>
                          <p style={{margin:'4px 0'}}><strong>Previous Points:</strong> {(d.previousPoints || 0).toFixed(2)}</p>
                        </div>
                        <div style={{flex:1}}>
                          <p style={{margin:'4px 0'}}><strong>New Total:</strong> <span style={{fontSize:'1.1rem',fontWeight:'bold',color:'#1e3a8a'}}>{(d.newTotalPoints || 0).toFixed(2)}</span></p>
                        </div>
                      </div>
                      {d.decision && <div style={{background:'#fff',border:'1px solid #ddd',borderRadius:'4px',padding:'10px',marginTop:'10px',whiteSpace:'pre-wrap'}}><strong>Decision:</strong> {d.decision}</div>}
                    </div>

                    {/* Attachments / Photos */}
                    {(d.attachments || []).filter(a => a.dataUrl).length > 0 && (
                      <div style={{background:'#f8f9fa',padding:'12px',borderRadius:'8px',borderLeft:'4px solid #d32f2f',marginBottom:'14px'}}>
                        <h4 style={{color:'#d32f2f',marginBottom:'8px',fontSize:'0.85rem',textTransform:'uppercase',borderBottom:'1px solid #ddd',paddingBottom:'4px'}}>Incident Photos</h4>
                        <div style={{display:'flex',flexWrap:'wrap',gap:'8px'}}>
                          {d.attachments.filter(a => a.dataUrl).map((att, i) => (
                            <img key={i} src={att.dataUrl} alt={att.filename} style={{maxWidth:'100%',maxHeight:'220px',borderRadius:'6px',border:'1px solid #ddd',objectFit:'contain'}} />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Employee Statement Section */}
                    <div style={{background:'#f8f9fa',padding:'12px',borderRadius:'8px',borderLeft:'4px solid #d32f2f',marginBottom:'14px'}}>
                      <h4 style={{color:'#d32f2f',marginBottom:'8px',fontSize:'0.85rem',textTransform:'uppercase',borderBottom:'1px solid #ddd',paddingBottom:'4px'}}>Employee Statement</h4>
                      <p style={{fontSize:'0.8rem',color:'#555',marginBottom:'8px'}}>Please write your statement below regarding this disciplinary action:</p>
                      <textarea
                        value={empStatement}
                        onChange={(e) => setEmpStatement(e.target.value)}
                        placeholder="Write your statement here..."
                        rows={5}
                        style={{width:'100%',padding:'10px',borderRadius:'6px',border:'1px solid #ccc',fontSize:'0.95rem',resize:'vertical'}}
                      />
                    </div>

                    {/* Signature Section */}
                    <div style={{background:'#f8f9fa',padding:'12px',borderRadius:'8px',borderLeft:'4px solid #d32f2f',marginBottom:'14px'}}>
                      <h4 style={{color:'#d32f2f',marginBottom:'8px',fontSize:'0.85rem',textTransform:'uppercase',borderBottom:'1px solid #ddd',paddingBottom:'4px'}}>Employee Signature</h4>
                      <p style={{fontSize:'0.8rem',color:'#555',marginBottom:'8px'}}>By typing your full name below, you acknowledge that you have read and understand this disciplinary action, and that a copy has been provided to you.</p>
                      <input
                        type="text"
                        placeholder="Type your full name as signature"
                        value={ackName}
                        onChange={(e) => setAckName(e.target.value)}
                        style={{width:'100%',padding:'12px',fontSize:'1.1rem',borderRadius:'8px',border:'2px solid #d32f2f',fontStyle:'italic'}}
                      />
                      <p style={{fontSize:'0.75rem',color:'#888',marginTop:'4px'}}>Date: {new Date().toLocaleDateString()}</p>
                    </div>
                  </>
                );
              })()}

              <button
                onClick={handleAcknowledge}
                disabled={ackLoading}
                style={{width:'100%',padding:'0.85rem',fontSize:'1rem',borderRadius:'8px',background:'#d32f2f',color:'#fff',border:'none',cursor:'pointer',fontWeight:'bold',marginTop:'0.5rem'}}
              >
                {ackLoading ? 'Processing...' : 'I Acknowledge This Disciplinary Action'}
              </button>
              {ackMsg && <p style={{color: ackMsg.includes('Acknowledged') ? '#4CAF50' : '#d32f2f', marginTop:'0.75rem', textAlign:'center'}}>{ackMsg}</p>}

              <div style={{marginTop:'16px',paddingTop:'12px',borderTop:'2px solid #d32f2f',textAlign:'center',fontSize:'0.7rem',color:'#666'}}>
                <div><strong>Traffic & Barrier Solutions, LLC</strong></div>
                <div>{new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}</div>
              </div>
            </div>
          </div>
        )}
        
        <div className="div-links">
          <Link 
            to="/employee-dashboard/work-order"
            className="btn-links"
          >
            <div className="text-center">
              <div className="work-order-icon">📋</div>
              <h2 className="work-order-title">Work Order</h2>
              <p className="text-gray-600">Create and manage work orders</p>
            </div>
          </Link>
          
          <Link 
            to="/employee-dashboard/employee-complaint-form"
            className="btn-links"
          >
            <div className="text-center">
              <div className="compant-form-icon">📝</div>
              <h2 className="complaint-form-title">Employee Complaint Form</h2>
              <p className="text-gray-600">Submit a complaint about your work environment</p>
            </div>
          </Link>
          
          <Link 
            to="/employee-dashboard/employee-handbook"
            className="btn-links"
          >
            <div className="text-center">
              <div className="work-order-icon">📖</div>
              <h2 className="work-order-title">Employee Handbook</h2>
              <p className="text-gray-600">Read and acknowledge the employee handbook</p>
            </div>
          </Link>
          <a
            href="https://tbs-server.onrender.com/api/employee-handbook/download"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-links"
          >
            <div className="text-center">
              <div className="work-order-icon">⬇️</div>
              <h2 className="work-order-title">Download Handbook PDF</h2>
              <p className="text-gray-600">View or download the employee handbook as a PDF</p>
            </div>
          </a>

          <Link 
            to="/employee-dashboard/shop-work-order"
            className="btn-links"
          >
            <div className="text-center">
              <div className="work-order-icon">🪧</div>
              <h2 className="work-order-title">Shop Work Order</h2>
              <p className="text-gray-600">Submit a shop work order for supervisor approval</p>
            </div>
          </Link>

          <Link 
            to="/employee-dashboard/leave-request"
            className="btn-links"
          >
            <div className="text-center">
              <div className="work-order-icon">🏖️</div>
              <h2 className="work-order-title">Request Time Off</h2>
              <p className="text-gray-600">Submit a leave request for approval</p>
            </div>
          </Link>

          <Link 
            to="/hydrovac-work-order"
            className="btn-links"
          >
            <div className="text-center">
              <div className="work-order-icon">🚛</div>
              <h2 className="work-order-title">Hydrovac Work Order</h2>
              <p className="text-gray-600">Submit a hydrovac daily work order</p>
            </div>
          </Link>

          <Link 
            to="/employee-dashboard/dirt-rock-work-order"
            className="btn-links"
          >
            <div className="text-center">
              <div className="work-order-icon">🪨</div>
              <h2 className="work-order-title">Dirt / Rock Work Order</h2>
              <p className="text-gray-600">Submit a dirt or rock delivery work order</p>
            </div>
          </Link>

          <Link 
            to="/employee-dashboard/job-site-inspection"
            className="btn-links"
          >
            <div className="text-center">
              <div className="work-order-icon">🔍</div>
              <h2 className="work-order-title">Job Site Inspection</h2>
              <p className="text-gray-600">Complete a job site safety inspection</p>
            </div>
          </Link>

          <Link 
            to="/employee-dashboard/safety-program-acknowledgment"
            className="btn-links"
          >
            <div className="text-center">
              <div className="work-order-icon">🦺</div>
              <h2 className="work-order-title">Safety Program – 2027</h2>
              <p className="text-gray-600">Read and sign the TBS Safety & Risk Management Program</p>
            </div>
          </Link>
        </div>
</div>
        <div className="ta-images-emp-section">
          <h2 className="employee-section-title">Typical Application (TA) Diagrams</h2>
          <button
            className="btn-links ta-toggle-btn"
            onClick={() => setShowTAImages(prev => !prev)}
          >
            {showTAImages ? 'Hide TA Diagrams' : 'View TA Diagrams'}
          </button>
          {showTAImages && (
            <div className="ta-images-grid">
              <div className="ta-image-card" onClick={() => setSelectedImage({ src: images["../assets/buffer and tapers/TA-10.svg"].default, title: 'TA-10' })}>
                <h4>TA-10</h4>
                <img src={images["../assets/buffer and tapers/TA-10.svg"].default} alt="TA-10 Diagram" />
              </div>
              <div className="ta-image-card" onClick={() => setSelectedImage({ src: images["../assets/buffer and tapers/TA-22.svg"].default, title: 'TA-22' })}>
                <h4>TA-22</h4>
                <img src={images["../assets/buffer and tapers/TA-22.svg"].default} alt="TA-22 Diagram" />
              </div>
              <div className="ta-image-card" onClick={() => setSelectedImage({ src: images["../assets/buffer and tapers/TA-32.svg"].default, title: 'TA-32' })}>
                <h4>TA-32</h4>
                <img src={images["../assets/buffer and tapers/TA-32.svg"].default} alt="TA-32 Diagram" />
              </div>
              <div className="ta-image-card" onClick={() => setSelectedImage({ src: images["../assets/buffer and tapers/TA-33.svg"].default, title: 'TA-33' })}>
                <h4>TA-33</h4>
                <img src={images["../assets/buffer and tapers/TA-33.svg"].default} alt="TA-33 Diagram" />
              </div>
              <div className="ta-image-card" onClick={() => setSelectedImage({ src: images["../assets/buffer and tapers/TA-37.svg"].default, title: 'TA-37' })}>
                <h4>TA-37</h4>
                <img src={images["../assets/buffer and tapers/TA-37.svg"].default} alt="TA-37 Diagram" />
              </div>
              <div className="ta-image-card" onClick={() => setSelectedImage({ src: images["../assets/charts/Formulas.svg"].default, title: 'Formulas' })}>
                <h4>Formulas</h4>
                <img src={images["../assets/charts/Formulas.svg"].default} alt="Formulas" />
              </div>
            </div>
          )}
          {selectedImage && (
            <div className="image-modal" onClick={() => setSelectedImage(null)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={() => setSelectedImage(null)}>×</button>
                <h3>{selectedImage.title}</h3>
                <img src={selectedImage.src} alt={selectedImage.title} />
              </div>
            </div>
          )}
        </div>

        <div className="ta-images-emp-section">
          <h2 className="employee-section-title">Reference Charts</h2>
          <button
            className="btn-links ta-toggle-btn"
            onClick={() => setShowCharts(prev => !prev)}
          >
            {showCharts ? 'Hide Charts' : 'View Charts'}
          </button>
          {showCharts && (
            <div className="ta-images-grid">
              <div className="ta-image-card" onClick={() => setSelectedImage({ src: images["../assets/charts/Buffer Space.svg"].default, title: 'Buffer Space' })}>
                <h4>Buffer Space</h4>
                <img src={images["../assets/charts/Buffer Space.svg"].default} alt="Buffer Space Chart" />
              </div>
              <div className="ta-image-card" onClick={() => setSelectedImage({ src: images["../assets/charts/Cone Spacing.svg"].default, title: 'Cone Spacing' })}>
                <h4>Cone Spacing</h4>
                <img src={images["../assets/charts/Cone Spacing.svg"].default} alt="Cone Spacing Chart" />
              </div>
              <div className="ta-image-card" onClick={() => setSelectedImage({ src: images["../assets/charts/Sign Spacing.svg"].default, title: 'Sign Spacing' })}>
                <h4>Sign Spacing</h4>
                <img src={images["../assets/charts/Sign Spacing.svg"].default} alt="Sign Spacing Chart" />
              </div>
              <div className="ta-image-card" onClick={() => setSelectedImage({ src: images["../assets/charts/Stop Sight.svg"].default, title: 'Stop Sight' })}>
                <h4>Stop Sight</h4>
                <img src={images["../assets/charts/Stop Sight.svg"].default} alt="Stop Sight Chart" />
              </div>
        </div>
          )}
          </div>
      
    </main>
          {!ipAllowed && <Footer />}
            </div>
  );
};

export default EmployeeDashboard;

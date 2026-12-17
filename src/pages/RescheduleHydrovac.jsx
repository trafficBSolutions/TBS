import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import { toast, ToastContainer } from 'react-toastify';
import 'react-datepicker/dist/react-datepicker.css';
import 'react-toastify/dist/ReactToastify.css';
import '../css/trafficcontrol.css';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function RescheduleHydrovac() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [newDate, setNewDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axios.get(`https://tbs-server.onrender.com/hydrovac/${id}`)
      .then(res => setJob(res.data))
      .catch(() => toast.error('Failed to load request details'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleReschedule = async (e) => {
    e.preventDefault();
    if (!newDate) return toast.error('Please select a new date');

    setSubmitting(true);
    try {
      const res = await axios.patch(`https://tbs-server.onrender.com/reschedule-hydrovac/${id}`, {
        newDate: newDate.toISOString()
      });
      toast.success(res.data.message);
      setTimeout(() => navigate('/hydrovac-services'), 2000);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to reschedule request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="control-main"><div className="apply-container"><h1>Loading...</h1></div></div>;

  if (!job) return <div className="control-main"><div className="apply-container"><h1>Request not found</h1></div></div>;

  return (
    <div>
      <Header activePage="/hydrovac-services" />
      <div className="control-main">
        <ToastContainer />
        <div className="apply-container">
          <h1 className="traffic-control-head">RESCHEDULE HYDROVAC REQUEST</h1>
          <div className="control-container container--narrow page-section">
            <div className="control-box">
              <h2>Reschedule Your Hydrovac Service Request</h2>
              <p>Current preferred date: <strong>{job.preferredDate}</strong></p>
            </div>

            <div className="job-actual-reschedule-box">
              <h3>Request Details:</h3>
              <ul>
                <li><strong>Name:</strong> {job.first} {job.last}</li>
                <li><strong>Company:</strong> {job.company}</li>
                <li><strong>Service Type:</strong> {job.serviceType}</li>
                <li><strong>Location:</strong> {job.address}, {job.city}, {job.state}</li>
              </ul>

              <form onSubmit={handleReschedule}>
                <div className="datepicker-container">
                  <label className="job-control-label">Select New Date *</label>
                  <DatePicker
                    selected={newDate}
                    onChange={(date) => setNewDate(date)}
                    minDate={new Date(new Date().setDate(new Date().getDate() + 1))}
                    inline
                    calendarClassName="custom-datepicker"
                  />
                  {newDate && (
                    <div className="selected-date-display">
                      <strong>New Date Selected:</strong> {newDate.toLocaleDateString('en-US')}
                    </div>
                  )}
                </div>

                <div className="submit-button-wrapper" style={{ marginTop: '20px' }}>
                  <button
                    type="submit"
                    className="btn btn--full submit-control"
                    disabled={submitting || !newDate}
                  >
                    {submitting ? 'Rescheduling...' : 'CONFIRM RESCHEDULE'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--cancel"
                    onClick={() => navigate(-1)}
                    style={{ marginTop: '10px' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

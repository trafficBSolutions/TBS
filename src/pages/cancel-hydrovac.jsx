import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

const CancelHydrovac = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCancel = async () => {
    setLoading(true);
    try {
      await axios.delete(`https://tbs-server.onrender.com/cancel-hydrovac/${id}`);
      setMessage('✅ Your hydrovac request has been cancelled. Check your email for confirmation.');
    } catch (err) {
      setMessage(err.response?.data?.error || '❌ Something went wrong while cancelling your request.');
    } finally {
      setLoading(false);
      setDone(true);
    }
  };

  return (
    <div>
      <Header activePage="/hydrovac-services" />
      <div style={{ padding: '3rem 1rem', textAlign: 'center', maxWidth: '500px', margin: '0 auto' }}>
        {done ? (
          <>
            <p style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>{message}</p>
            <button
              onClick={() => navigate('/hydrovac-services')}
              style={{ padding: '0.7rem 1.5rem', backgroundColor: '#17365D', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer' }}
            >
              Back to Hydrovac Services
            </button>
          </>
        ) : (
          <>
            <h2 style={{ color: '#d9534f', marginBottom: '1rem' }}>⚠️ Cancel Hydrovac Request?</h2>
            <p style={{ marginBottom: '1.5rem' }}>This action cannot be undone.</p>
            <button
              onClick={handleCancel}
              disabled={loading}
              style={{ padding: '0.7rem 1.5rem', backgroundColor: '#d9534f', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer', marginRight: '1rem' }}
            >
              {loading ? 'Cancelling...' : 'Yes, Cancel Request'}
            </button>
            <button
              onClick={() => navigate(-1)}
              style={{ padding: '0.7rem 1.5rem', backgroundColor: '#6c757d', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer' }}
            >
              Go Back
            </button>
          </>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default CancelHydrovac;

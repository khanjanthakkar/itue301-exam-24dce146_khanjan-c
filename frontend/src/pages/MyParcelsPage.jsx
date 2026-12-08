import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api';

const FILTERS = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    async function loadParcels() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!res.ok) throw new Error();
        const data = await res.json();
        setParcels(data.parcels);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    loadParcels();
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    setCancelError('');
    try {
      const res = await fetch(`${API_URL}/parcels/${trackingId}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }
      if (!res.ok) throw new Error(data.message);
      // update only that parcel from the response, no re-fetch
      setParcels((prev) => prev.map((p) => (p.trackingId === trackingId ? data.parcel : p)));
    } catch (err) {
      setCancelError(err.message || 'Could not cancel the parcel.');
    }
  }

  // filtered at render time, full array stays in state
  const visible = filter === 'all' ? parcels : parcels.filter((p) => p.status === filter);

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <div className="eyebrow">Shipments · {parcels.length}</div>
          <h1>My Parcels</h1>
          <p>Track everything you have booked with SwiftParcel.</p>
        </div>
        <label className="filter">
          Status
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {FILTERS.map((f) => (
              <option key={f} value={f}>{f === 'all' ? 'All' : f}</option>
            ))}
          </select>
        </label>
      </div>

      {cancelError && <div className="msg msg-error">{cancelError}</div>}

      {loading ? (
        <div className="state"><div className="spinner" />Loading your parcels…</div>
      ) : error ? (
        <div className="msg msg-error">{error}</div>
      ) : visible.length === 0 ? (
        <div className="panel state"><div className="state-icon">📭</div>No parcels to show.</div>
      ) : (
        <div className="parcel-grid">
          {visible.map((p) => (
            <ParcelCard
              key={p._id}
              trackingId={p.trackingId}
              destinationCity={p.destinationCity}
              weightKg={p.weightKg}
              serviceType={p.serviceType}
              status={p.status}
              charge={p.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}

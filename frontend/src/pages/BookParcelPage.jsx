import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api';

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);

  // controlled inputs
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedId, setBookedId] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_URL}/hubs`)
      .then((res) => res.json())
      .then((data) => setHubs(data.hubs || []))
      .catch(() => setHubs([]));
  }, []);

  // derived during render, not stored in state
  const weight = parseFloat(weightKg);
  const selectedHub = hubs.find((h) => h._id === originHubId);
  const estimate = weight > 0 ? Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1)) : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedId('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ originHubId, destinationCity, weightKg: weight, serviceType }),
      });
      const data = await res.json();
      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }
      if (!res.ok) throw new Error(data.errors?.join(', ') || data.message);

      setBookedId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('');
    } catch (err) {
      setError(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <div className="eyebrow">New shipment</div>
          <h1>Book a Parcel</h1>
          <p>Choose a pickup hub, enter the details and see your charge instantly.</p>
        </div>
      </div>

      {error && <div className="msg msg-error">{error}</div>}
      {bookedId && (
        <div className="msg msg-success">
          Parcel booked! Tracking ID: <span className="booked-id">{bookedId}</span>
        </div>
      )}

      <form className="book-layout" onSubmit={handleSubmit}>
        <div className="panel">
        <div className="book-grid">
          <div className="field">
            <label htmlFor="hub">Origin hub</label>
            <select id="hub" value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
              <option value="">Select a hub</option>
              {hubs.map((h) => (
                <option key={h._id} value={h._id} disabled={!h.isOperational}>
                  {h.name}, {h.city}{!h.isOperational ? ' (not operational)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="dest">Destination city</label>
            <input id="dest" value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} placeholder="e.g. Surat" required />
          </div>

          <div className="field">
            <label htmlFor="weight">Weight (kg)</label>
            <input id="weight" type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} placeholder="0.1 – 30" required />
          </div>

          <div className="field">
            <label htmlFor="service">Service type</label>
            <select id="service" value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
              <option value="standard">Standard</option>
              <option value="express">Express (×1.5)</option>
            </select>
          </div>
        </div>
        </div>

        <aside className="summary">
          <h3>Booking summary</h3>
          <div className="summary-row"><span>From</span><strong>{selectedHub ? selectedHub.city : '—'}</strong></div>
          <div className="summary-row"><span>To</span><strong>{destinationCity || '—'}</strong></div>
          <div className="summary-row"><span>Weight</span><strong>{weight > 0 ? `${weight} kg` : '—'}</strong></div>
          <div className="summary-row"><span>Service</span><strong>{serviceType}</strong></div>

          <div className="estimate">
            <span className="label">Estimated charge: </span>
            <span className="amount">₹{estimate}</span>
          </div>

          <button className="btn btn-accent" disabled={submitting}>{submitting ? 'Booking…' : 'Book parcel'}</button>
          <div className="formula">(₹50 + ₹20 × kg) × 1.5 if express</div>
        </aside>
      </form>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api';
import { STATUS_COLORS } from '../statusColors';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadParcels() {
      try {
        const res = await fetch(`${API_URL}/parcels`, {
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
        setError('Unable to load parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    loadParcels();
  }, [token, logout, navigate]);

  // move a parcel one step forward: booked -> in-transit -> out-for-delivery -> delivered
  async function advance(parcel) {
    setError('');
    const next = FLOW[FLOW.indexOf(parcel.status) + 1];
    try {
      const res = await fetch(`${API_URL}/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setParcels((prev) => prev.map((p) => (p._id === parcel._id ? { ...p, status: data.parcel.status } : p)));
    } catch (err) {
      setError(err.message || 'Could not update status.');
    }
  }

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <div className="eyebrow">Delivery agent</div>
          <h1>Agent Panel</h1>
          <p>Move parcels forward as they travel to their destination.</p>
        </div>
      </div>

      {error && <div className="msg msg-error">{error}</div>}

      {loading ? (
        <div className="state"><div className="spinner" />Loading parcels…</div>
      ) : parcels.length === 0 ? (
        <div className="panel state"><div className="state-icon">🚚</div>No parcels booked yet.</div>
      ) : (
        <div className="panel table-wrap">
          <table className="agent-table">
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Customer</th>
                <th>Route</th>
                <th>Weight</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {parcels.map((p) => {
                const color = STATUS_COLORS[p.status];
                const next = FLOW[FLOW.indexOf(p.status) + 1];
                return (
                  <tr key={p._id}>
                    <td className="mono">
                      {p.trackingId}
                      {p.serviceType === 'express' && <span className="tag-express">EXPRESS</span>}
                    </td>
                    <td>{p.customerId?.name || '—'}</td>
                    <td>{p.originHubId?.city || '—'} → {p.destinationCity}</td>
                    <td>{p.weightKg} kg</td>
                    <td>
                      <span className="pill" style={{ color, background: `${color}1a` }}>
                        {p.status.replaceAll('-', ' ')}
                      </span>
                    </td>
                    <td className="right">
                      {next && FLOW.includes(p.status) ? (
                        <button className="btn btn-small" onClick={() => advance(p)}>
                          Mark {next.replaceAll('-', ' ')}
                        </button>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

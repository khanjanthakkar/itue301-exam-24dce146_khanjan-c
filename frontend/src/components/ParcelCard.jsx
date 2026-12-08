// Presentational only: receives data + onCancel, never calls the API itself.
const STATUS_COLORS = {
  booked: '#2563eb',             // blue
  'in-transit': '#ea7a0c',       // orange
  'out-for-delivery': '#7c3aed', // purple
  delivered: '#16a34a',          // green
  cancelled: '#6b7280',          // grey
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  const color = STATUS_COLORS[status] || '#6b7280';

  return (
    <article className="parcel-card">
      <div className="pc-body">
        <div className="pc-top">
          <div>
            <div className="pc-id-label">Tracking ID</div>
            <div className="pc-id">{trackingId}</div>
          </div>
          <span className="pill" style={{ color, background: `${color}1a` }}>
            {status.replaceAll('-', ' ')}
          </span>
        </div>

        <div className="pc-dest">
          <small>Deliver to</small>
          {destinationCity}
          {serviceType === 'express' && <span className="tag-express">EXPRESS</span>}
        </div>

        <dl className="pc-meta">
          <div><dt>Weight</dt><dd>{weightKg} kg</dd></div>
          <div><dt>Service</dt><dd>{serviceType}</dd></div>
          <div><dt>Charge</dt><dd>₹{charge}</dd></div>
        </dl>

        {status === 'booked' && (
          <div className="pc-actions">
            <button className="btn btn-danger" onClick={() => onCancel(trackingId)}>Cancel</button>
          </div>
        )}
      </div>
    </article>
  );
}

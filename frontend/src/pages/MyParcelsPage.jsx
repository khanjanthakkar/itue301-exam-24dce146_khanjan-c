import ParcelCard from '../components/ParcelCard';

export default function MyParcelsPage() {
  const parcels = [];

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <h1>My Parcels</h1>
          <p>Track everything you have booked with SwiftParcel.</p>
        </div>
      </div>

      <div className="parcel-grid">
        {parcels.map((p) => (
          <ParcelCard key={p._id} {...p} onCancel={() => {}} />
        ))}
      </div>
    </div>
  );
}

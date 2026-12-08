export default function AgentPanel() {
  return (
    <div className="container">
      <div className="page-head">
        <div>
          <div className="eyebrow">Delivery agent</div>
          <h1>Agent Panel</h1>
          <p>Delivery agent tools.</p>
        </div>
      </div>

      <div className="panel state">
        <div className="state-icon">🚚</div>
        Parcel status updates will appear here.
      </div>
    </div>
  );
}

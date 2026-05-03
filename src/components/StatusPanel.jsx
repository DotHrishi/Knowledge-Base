export default function StatusPanel({ status, onClose }) {
  if (!status) return null;

  return (
    <div className="status-overlay" onClick={onClose}>
      <div className="status-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16
          }}
        >
          <h3 style={{ margin: 0 }}>Knowledge Base Status</h3>
          <button className="btn btn-outline" style={{ padding: '4px 8px' }} onClick={onClose}>
            Close
          </button>
        </div>

        <div className="status-row">
          <span className="status-row-label">Status</span>
          <span className={`status-badge ${status.initialized ? 'online' : 'offline'}`}>
            <span className="status-dot" />
            {status.initialized ? 'Online' : 'Offline'}
          </span>
        </div>

        <div className="status-row">
          <span className="status-row-label">Documents</span>
          <span className="status-row-value">{status.documentCount}</span>
        </div>

        <div className="status-row">
          <span className="status-row-label">Wiki Compiled</span>
          <span className="status-row-value">
            {status.wikiCompiled ? 'Yes' : 'No'}
          </span>
        </div>

        <div className="status-row">
          <span className="status-row-label">Categories</span>
          <span className="status-row-value">
            {status.categories?.join(', ') || 'None'}
          </span>
        </div>

        <div className="status-row">
          <span className="status-row-label">Model</span>
          <span className="status-row-value">
            LLaMA-3.3-70B
          </span>
        </div>

        <div className="status-row">
          <span className="status-row-label">Provider</span>
          <span className="status-row-value">Groq</span>
        </div>
      </div>
    </div>
  );
}

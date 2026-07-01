import { useState } from 'react';
import axios from 'axios';
import { useAdminContext } from './AdminLayout';

interface SnapshotDetail {
  id: string;
  auditTaskId: string;
  warehouseId: string;
  warehouseName: string;
  inventoryId: string;
  itemSku: string;
  itemName: string;
  shelfLocation: string;
  snapshotQuantity: number;
  createdAt: string;
}

const apiUrl = import.meta.env.VITE_API_URL;

function getAuthHeaders() {
  const token = localStorage.getItem('freshaudit_token');
  return { Authorization: `Bearer ${token}` };
}

export function SnapshotsPage() {
  const { audits, setMessage, setError: setPageError } = useAdminContext();
  const copyToClipboard = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setMessage('ID copied to clipboard.');
    } catch (err: any) {
      setPageError('Could not copy ID to clipboard.');
    }
  };
  const [selectedSnapshotTaskId, setSelectedSnapshotTaskId] = useState('');
  const [snapshotTaskId, setSnapshotTaskId] = useState('');
  const [reportTaskId, setReportTaskId] = useState('');
  const [snapshotDetails, setSnapshotDetails] = useState<SnapshotDetail[]>([]);
  const [snapshotLoading, setSnapshotLoading] = useState(false);
  const [error, setError] = useState('');

  const createSnapshot = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setPageError('');
    try {
      await axios.post(`${apiUrl}/audits/${snapshotTaskId}/snapshot`, {}, { headers: getAuthHeaders() });
      setSnapshotTaskId('');
      setMessage('Snapshot created successfully.');
    } catch (err: any) {
      setPageError(err.response?.data?.message || 'Could not create snapshot.');
    }
  };

  const downloadReport = async () => {
    setMessage('');
    setPageError('');
    try {
      const response = await axios.get(`${apiUrl}/reports/variance/${reportTaskId}`, {
        headers: getAuthHeaders(),
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `variance-${reportTaskId}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setMessage('Report download started.');
    } catch (err: any) {
      setPageError(err.response?.data?.message || 'Could not download report.');
    }
  };

  const loadSnapshotDetails = async (auditTaskId: string) => {
    if (!auditTaskId) {
      setSnapshotDetails([]);
      return;
    }

    setSnapshotLoading(true);
    setError('');
    try {
      const response = await axios.get(`${apiUrl}/audits/${auditTaskId}/snapshots`, { headers: getAuthHeaders() });
      setSnapshotDetails(response.data || []);
    } catch (err: any) {
      setSnapshotDetails([]);
      setError(err.response?.data?.message || 'Could not load snapshot details.');
    } finally {
      setSnapshotLoading(false);
    }
  };

  return (
    <article className="data-card">
      <h2 className="section-title">Snapshot Records</h2>
      <p className="section-note">View detailed snapshot records for selected audit tasks.</p>
      <div className="input-group">
        <label>
          Audit Task
          <select value={selectedSnapshotTaskId} onChange={(event) => {
            setSelectedSnapshotTaskId(event.target.value);
            loadSnapshotDetails(event.target.value);
          }}>
            <option value="">Select audit task</option>
            {audits.map((audit) => (
              <option key={audit.id} value={audit.id}>{audit.taskKey} — {audit.name}</option>
            ))}
          </select>
        </label>
      </div>

      <section className="form-grid">
        <article className="form-card">
          <h2 className="section-title">Create Snapshot</h2>
          <form onSubmit={createSnapshot} className="input-group">
            <label>
              Audit Task
              <select value={snapshotTaskId} onChange={(event) => setSnapshotTaskId(event.target.value)} required>
                <option value="">Select audit task</option>
                {audits.map((audit) => (
                  <option key={audit.id} value={audit.id}>{audit.taskKey} — {audit.name}</option>
                ))}
              </select>
            </label>
            <div className="control-footer">
              <button className="button" type="submit">Create Snapshot</button>
            </div>
          </form>
        </article>

        <article className="form-card">
          <h2 className="section-title">Download Report</h2>
          <label>
            Audit Task
            <select value={reportTaskId} onChange={(event) => setReportTaskId(event.target.value)} required>
              <option value="">Select audit task</option>
              {audits.map((audit) => (
                <option key={audit.id} value={audit.id}>{audit.taskKey} — {audit.name}</option>
              ))}
            </select>
          </label>
          <div className="control-footer">
            <button className="button" type="button" onClick={downloadReport} disabled={!reportTaskId}>Download CSV</button>
          </div>
        </article>
      </section>

      {snapshotLoading ? (
        <p>Loading snapshot details...</p>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : snapshotDetails.length === 0 ? (
        <p>{selectedSnapshotTaskId ? 'No snapshot details available.' : 'Please select an audit task.'}</p>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Snapshot ID</th>
                <th>Warehouse</th>
                <th>Inventory ID</th>
                <th>SKU</th>
                <th>Item Name</th>
                <th>Shelf Location</th>
                <th>Qty</th>
              </tr>
            </thead>
            <tbody>
              {snapshotDetails.map((snapshot) => (
                <tr key={snapshot.id}>
                  <td>
                    <div className="id-cell">
                      <span title={snapshot.id}>{snapshot.id.slice(0, 8)}…</span>
                      <button className="copy-button" type="button" onClick={() => copyToClipboard(snapshot.id)}>Copy</button>
                    </div>
                  </td>
                  <td>{snapshot.warehouseName}</td>
                  <td>
                    <div className="id-cell">
                      <span title={snapshot.inventoryId}>{snapshot.inventoryId.slice(0, 8)}…</span>
                      <button className="copy-button" type="button" onClick={() => copyToClipboard(snapshot.inventoryId)}>Copy</button>
                    </div>
                  </td>
                  <td>{snapshot.itemSku}</td>
                  <td>{snapshot.itemName}</td>
                  <td>{snapshot.shelfLocation}</td>
                  <td>{snapshot.snapshotQuantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
}

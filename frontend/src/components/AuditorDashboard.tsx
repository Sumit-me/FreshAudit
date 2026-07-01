import { useEffect, useState } from 'react';
import axios from 'axios';
import './Dashboard.css';

interface Warehouse {
  id: string;
  name: string;
  location: string;
}

interface AuditTask {
  id: string;
  taskKey: string;
  name: string;
  status: string;
}

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

const apiUrl = import.meta.env.VITE_API_URL;

function getAuthHeaders() {
  const token = localStorage.getItem('freshaudit_token');
  return { Authorization: `Bearer ${token}` };
}

export function AuditorDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [audits, setAudits] = useState<AuditTask[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [scanState, setScanState] = useState({ auditTaskId: '', warehouseId: '', shelfLocation: '', itemSku: '' });
  const [countState, setCountState] = useState({ auditTaskId: '', auditSnapshotId: '', auditedQuantity: '' });
  const [expectedLocations, setExpectedLocations] = useState<string[]>([]);
  const [locationsLoading, setLocationsLoading] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);

  const loadData = async () => {
    try {
      const userJson = localStorage.getItem('freshaudit_user');
      if (userJson) setUser(JSON.parse(userJson));

      const [warehousesRes, auditsRes] = await Promise.all([
        axios.get(`${apiUrl}/warehouses/assigned`, { headers: getAuthHeaders() }),
        axios.get(`${apiUrl}/audits/assigned`, { headers: getAuthHeaders() }),
      ]);

      setWarehouses(warehousesRes.data);
      setAudits(auditsRes.data);
    } catch (err) {
      setError('Unable to load auditor data. Please refresh or login again.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const refresh = () => {
    setMessage('');
    setError('');
    setScanResult(null);
    setExpectedLocations([]);
    loadData();
  };

  const fetchExpectedLocations = async (auditTaskId: string, warehouseId: string) => {
    if (!auditTaskId || !warehouseId) {
      setExpectedLocations([]);
      return;
    }

    setLocationsLoading(true);
    try {
      const response = await axios.get(`${apiUrl}/audits/${auditTaskId}/locations`, {
        headers: getAuthHeaders(),
        params: { warehouseId },
      });
      setExpectedLocations(response.data.shelfLocations || []);
    } catch (err: any) {
      setExpectedLocations([]);
    } finally {
      setLocationsLoading(false);
    }
  };

  useEffect(() => {
    fetchExpectedLocations(scanState.auditTaskId, scanState.warehouseId);
  }, [scanState.auditTaskId, scanState.warehouseId]);

  const scanLocation = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const response = await axios.post(`${apiUrl}/audits/${scanState.auditTaskId}/scan-location`, {
        warehouseId: scanState.warehouseId,
        shelfLocation: scanState.shelfLocation,
      }, { headers: getAuthHeaders() });
      setScanResult(response.data);
      setMessage('Shelf scanned successfully.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not scan shelf.');
    }
  };

  const scanSku = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const response = await axios.post(`${apiUrl}/audits/${scanState.auditTaskId}/scan-sku`, {
        warehouseId: scanState.warehouseId,
        shelfLocation: scanState.shelfLocation,
        itemSku: scanState.itemSku,
      }, { headers: getAuthHeaders() });
      setScanResult(response.data);
      setMessage('SKU scanned successfully.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not scan SKU.');
    }
  };

  const submitCount = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await axios.post(`${apiUrl}/audits/${countState.auditTaskId}/submit-count`, {
        auditSnapshotId: countState.auditSnapshotId,
        auditedQuantity: Number(countState.auditedQuantity),
      }, { headers: getAuthHeaders() });
      setCountState({ auditTaskId: '', auditSnapshotId: '', auditedQuantity: '' });
      setMessage('Count submitted successfully.');
      setScanResult(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not submit count.');
    }
  };

  if (!user) {
    return <div className="dashboard-page">Loading user session...</div>;
  }

  return (
    <main className="dashboard-page">
      <section className="dashboard-shell">
        <header className="dashboard-header">
          <div className="dashboard-title-group">
            <p className="dashboard-subtitle">Hub Auditor</p>
            <h1>Scan and Count Workflow</h1>
            <p className="dashboard-description">Manage your assigned warehouse audits, scan shelf locations, scan SKUs, and submit counted quantities.</p>
          </div>
          <div className="dashboard-actions">
            <button className="button button-secondary" type="button" onClick={refresh}>Refresh</button>
            <button className="button logout-button" type="button" onClick={() => { localStorage.removeItem('freshaudit_token'); localStorage.removeItem('freshaudit_user'); window.location.href = '/login'; }}>Logout</button>
          </div>
        </header>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        <div className="dashboard-stats">
          <article className="stat-card">
            <span>Assigned Warehouses</span>
            <strong>{warehouses.length}</strong>
            <p>Warehouse locations you can audit.</p>
          </article>
          <article className="stat-card">
            <span>Assigned Audits</span>
            <strong>{audits.length}</strong>
            <p>Active audits you can process.</p>
          </article>
          <article className="stat-card">
            <span>Current Task</span>
            <strong>{scanState.auditTaskId ? scansanitize(scanState.auditTaskId) : 'None'}</strong>
            <p>Select your audit before scanning shelves or SKUs.</p>
          </article>
        </div>

        <section className="card-grid">
          <article className="list-card">
            <h2 className="section-title">Your Warehouses</h2>
            <ul>
              {warehouses.length === 0 ? <li>No assigned warehouses yet.</li> : warehouses.map((warehouse) => (
                <li key={warehouse.id}>📍 {warehouse.name} — {warehouse.location}</li>
              ))}
            </ul>
          </article>
          <article className="list-card">
            <h2 className="section-title">Active Audits</h2>
            <ul>
              {audits.length === 0 ? <li>No active audits found.</li> : audits.map((audit) => (
                <li key={audit.id}>📋 {audit.taskKey} — {audit.name}</li>
              ))}
            </ul>
          </article>
        </section>

        <section className="form-grid">
          <article className="form-card">
            <h2>Scan Shelf Location</h2>
            <form onSubmit={scanLocation} className="input-group">
              <label>
                Audit Task
                <select value={scanState.auditTaskId} onChange={(event) => setScanState({ ...scanState, auditTaskId: event.target.value })} required>
                  <option value="">Select audit task</option>
                  {audits.map((audit) => (
                    <option key={audit.id} value={audit.id}>{audit.taskKey} — {audit.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Warehouse
                <select value={scanState.warehouseId} onChange={(event) => setScanState({ ...scanState, warehouseId: event.target.value })} required>
                  <option value="">Select warehouse</option>
                  {warehouses.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Shelf Location
                <input value={scanState.shelfLocation} onChange={(event) => setScanState({ ...scanState, shelfLocation: event.target.value })} placeholder="Aisle_A-Bay_05-Shelf_02" required />
              </label>
              {scanState.auditTaskId && scanState.warehouseId ? (
                <div className="expected-locations">
                  <strong>Expected snapshot shelf locations</strong>
                  {locationsLoading ? (
                    <p>Loading expected locations...</p>
                  ) : expectedLocations.length > 0 ? (
                    <ul>
                      {expectedLocations.map((location) => (
                        <li key={location}>{location}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>No snapshot locations found for this task and warehouse.</p>
                  )}
                </div>
              ) : null}
              <div className="control-footer">
                <button className="button" type="submit">Scan Shelf</button>
              </div>
            </form>
          </article>

          <article className="form-card">
            <h2>Scan SKU</h2>
            <form onSubmit={scanSku} className="input-group">
              <label>
                Audit Task
                <select value={scanState.auditTaskId} onChange={(event) => setScanState({ ...scanState, auditTaskId: event.target.value })} required>
                  <option value="">Select audit task</option>
                  {audits.map((audit) => (
                    <option key={audit.id} value={audit.id}>{audit.taskKey} — {audit.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Warehouse
                <select value={scanState.warehouseId} onChange={(event) => setScanState({ ...scanState, warehouseId: event.target.value })} required>
                  <option value="">Select warehouse</option>
                  {warehouses.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
                  ))}
                </select>
              </label>
              <label>
                SKU
                <input value={scanState.itemSku} onChange={(event) => setScanState({ ...scanState, itemSku: event.target.value })} required />
              </label>
              <div className="control-footer">
                <button className="button" type="submit">Scan SKU</button>
              </div>
            </form>
          </article>

          <article className="form-card">
            <h2>Submit Count</h2>
            <form onSubmit={submitCount} className="input-group">
              <label>
                Audit Task
                <select value={countState.auditTaskId} onChange={(event) => setCountState({ ...countState, auditTaskId: event.target.value })} required>
                  <option value="">Select audit task</option>
                  {audits.map((audit) => (
                    <option key={audit.id} value={audit.id}>{audit.taskKey}</option>
                  ))}
                </select>
              </label>
              <label>
                Snapshot Id
                <input value={countState.auditSnapshotId} onChange={(event) => setCountState({ ...countState, auditSnapshotId: event.target.value })} required />
              </label>
              <label>
                Counted Quantity
                <input type="number" value={countState.auditedQuantity} onChange={(event) => setCountState({ ...countState, auditedQuantity: event.target.value })} required />
              </label>
              <div className="control-footer">
                <button className="button" type="submit">Submit Count</button>
              </div>
            </form>
          </article>
        </section>

        {scanResult && (
          <article className="preview-card">
            <h2 className="section-title">Scan Result</h2>
            {scanResult.items ? (
              <>
                <p><strong>Shelf Location:</strong> {scanResult.shelfLocation}</p>
                <p><strong>Items found:</strong></p>
                <ul className="result-list">
                  {scanResult.items.map((item: { itemSku: string; itemName: string }) => (
                    <li key={item.itemSku}>
                      <strong>{item.itemSku}</strong> — {item.itemName}
                    </li>
                  ))}
                </ul>
              </>
            ) : scanResult.itemSku ? (
              <>
                <p><strong>SKU scanned:</strong> {scanResult.itemSku}</p>
                <p><strong>Item name:</strong> {scanResult.itemName}</p>
                {scanResult.auditSnapshotId && (
                  <p><strong>Snapshot ID:</strong> {scanResult.auditSnapshotId}</p>
                )}
              </>
            ) : (
              <p>Scan completed successfully.</p>
            )}
          </article>
        )}
      </section>
    </main>
  );
}

function scansanitize(value: string) {
  return value.length > 10 ? `${value.slice(0, 8)}...` : value;
}

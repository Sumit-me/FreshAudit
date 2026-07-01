import { useEffect, useState } from 'react';
import axios from 'axios';
import './Dashboard.css';

interface Inventory {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  warehouseId: string;
  shelfLocation: string;
  lastUpdatedAt: string;
}

interface Warehouse {
  id: string;
  name: string;
  location: string;
  createdAt: string;
  auditors?: Array<{ user: { id: string; name: string; email: string } }>;
  inventories?: Inventory[];
}

interface Auditor {
  id: string;
  email: string;
  name: string;
}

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

interface AuditTask {
  id: string;
  taskKey: string;
  name: string;
  status: string;
  warehouseId: string;
  warehouseName?: string;
  snapshotCreated?: boolean;
  snapshotAt?: string;
  createdAt: string;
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

export function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [auditors, setAuditors] = useState<Auditor[]>([]);
  const [audits, setAudits] = useState<AuditTask[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [warehouseForm, setWarehouseForm] = useState({ name: '', location: '' });
  const [auditorForm, setAuditorForm] = useState({ name: '', email: '', password: '' });
  const [assignForm, setAssignForm] = useState({ warehouseId: '', auditorId: '' });
  const [auditForm, setAuditForm] = useState({ name: '', description: '', warehouseId: '', targetLocations: '', targetCategories: '' });
  const [snapshotTaskId, setSnapshotTaskId] = useState('');
  const [selectedSnapshotTaskId, setSelectedSnapshotTaskId] = useState('');
  const [snapshotDetails, setSnapshotDetails] = useState<SnapshotDetail[]>([]);
  const [snapshotLoading, setSnapshotLoading] = useState(false);
  const [reportTaskId, setReportTaskId] = useState('');
  const [adjustForm, setAdjustForm] = useState({ warehouseId: '', inventoryId: '', auditTaskId: '', approvedQuantity: '', reason: '' });

  const loadData = async () => {
    try {
      const userJson = localStorage.getItem('freshaudit_user');
      if (userJson) setUser(JSON.parse(userJson));

      const [warehousesRes, auditorsRes, auditsRes] = await Promise.all([
        axios.get(`${apiUrl}/warehouses`, { headers: getAuthHeaders() }),
        axios.get(`${apiUrl}/auth/auditors`, { headers: getAuthHeaders() }),
        axios.get(`${apiUrl}/audits`, { headers: getAuthHeaders() }),
      ]);

      setWarehouses(warehousesRes.data);
      setAuditors(auditorsRes.data);
      setAudits(auditsRes.data);
    } catch (err) {
      setError('Unable to load admin data. Please refresh or login again.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const copyToClipboard = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setMessage('ID copied to clipboard');
    } catch (err) {
      setError('Failed to copy ID. Please try manually.');
    }
  };

  const refresh = () => {
    setMessage('');
    setError('');
    loadData();
  };

  const createWarehouse = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await axios.post(`${apiUrl}/warehouses`, warehouseForm, { headers: getAuthHeaders() });
      setWarehouseForm({ name: '', location: '' });
      setMessage('Warehouse created successfully.');
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not create warehouse.');
    }
  };

  const createAuditor = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await axios.post(`${apiUrl}/auth/create-auditor`, auditorForm, { headers: getAuthHeaders() });
      setAuditorForm({ name: '', email: '', password: '' });
      setMessage('Auditor created successfully.');
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not create auditor.');
    }
  };

  const assignAuditor = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await axios.post(`${apiUrl}/warehouses/${assignForm.warehouseId}/assign-auditor`, { auditorId: assignForm.auditorId }, { headers: getAuthHeaders() });
      setAssignForm({ warehouseId: '', auditorId: '' });
      setMessage('Auditor assigned successfully.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not assign auditor.');
    }
  };

  const createAudit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await axios.post(`${apiUrl}/audits`, {
        name: auditForm.name,
        description: auditForm.description,
        warehouseId: auditForm.warehouseId,
        targetLocations: auditForm.targetLocations ? auditForm.targetLocations.split(',').map((item) => item.trim()) : [],
        targetCategories: auditForm.targetCategories ? auditForm.targetCategories.split(',').map((item) => item.trim()) : [],
      }, { headers: getAuthHeaders() });
      setAuditForm({ name: '', description: '', warehouseId: '', targetLocations: '', targetCategories: '' });
      setMessage('Audit task created successfully.');
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not create audit task.');
    }
  };

  const createSnapshot = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await axios.post(`${apiUrl}/audits/${snapshotTaskId}/snapshot`, {}, { headers: getAuthHeaders() });
      setSnapshotTaskId('');
      setMessage('Snapshot created successfully.');
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not create snapshot.');
    }
  };

  const loadSnapshotDetails = async (auditTaskId: string) => {
    if (!auditTaskId) {
      setSnapshotDetails([]);
      return;
    }

    setSnapshotLoading(true);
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

  useEffect(() => {
    loadSnapshotDetails(selectedSnapshotTaskId);
  }, [selectedSnapshotTaskId]);

  const downloadReport = async () => {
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
      setError(err.response?.data?.message || 'Could not download report.');
    }
  };

  const approveAdjustment = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await axios.post(`${apiUrl}/warehouses/${adjustForm.warehouseId}/inventory/${adjustForm.inventoryId}/approve-adjustment`, {
        auditTaskId: adjustForm.auditTaskId,
        approvedQuantity: Number(adjustForm.approvedQuantity),
        reason: adjustForm.reason,
      }, { headers: getAuthHeaders() });
      setAdjustForm({ warehouseId: '', inventoryId: '', auditTaskId: '', approvedQuantity: '', reason: '' });
      setMessage('Adjustment approved successfully.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not approve adjustment.');
    }
  };

  const activeAuditCount = audits.filter((audit) => audit.status === 'ACTIVE').length;
  const pendingAuditCount = audits.filter((audit) => audit.status === 'PENDING').length;
  const snapshotCreatedCount = audits.filter((audit) => audit.snapshotCreated).length;
  const totalInventoryCount = warehouses.flatMap((warehouse) => warehouse.inventories ?? []).length;
  const assignedWarehouseCount = warehouses.filter((warehouse) => (warehouse.auditors?.length ?? 0) > 0).length;
  const auditorAssignments = auditors.map((auditor) => {
    const assignedWarehouses = warehouses.filter((warehouse) =>
      warehouse.auditors?.some((assignment) => assignment.user.id === auditor.id)
    );
    return {
      ...auditor,
      assignedWarehouses,
      assignedCount: assignedWarehouses.length,
    };
  });

  if (!user) {
    return <div className="dashboard-page">Loading user session...</div>;
  }

  return (
    <main className="dashboard-page">
      <section className="dashboard-shell">
        <header className="dashboard-header">
          <div className="dashboard-title-group">
            <p className="dashboard-subtitle">Central Admin</p>
            <h1>Warehouse Control Center</h1>
            <p className="dashboard-description">Create warehouses, auditors, audits, snapshots, reports, and approve inventory adjustments from one admin panel.</p>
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
            <span>Warehouses</span>
            <strong>{warehouses.length}</strong>
            <p>Total warehouses managed.</p>
          </article>
          <article className="stat-card">
            <span>Auditors</span>
            <strong>{auditors.length}</strong>
            <p>Hub auditors available for assignment.</p>
          </article>
          <article className="stat-card">
            <span>Audit Tasks</span>
            <strong>{audits.length}</strong>
            <p>Audit tasks created across your warehouses.</p>
          </article>
        </div>

        <section className="dashboard-panels">
          <article className="panel-card">
            <h2 className="section-title">Admin Summary</h2>
            <div className="summary-grid">
              <div className="stat-card summary-card">
                <span>Active Audits</span>
                <strong>{activeAuditCount}</strong>
              </div>
              <div className="stat-card summary-card">
                <span>Pending Audits</span>
                <strong>{pendingAuditCount}</strong>
              </div>
              <div className="stat-card summary-card">
                <span>Snapshots Created</span>
                <strong>{snapshotCreatedCount}</strong>
              </div>
              <div className="stat-card summary-card">
                <span>Total Inventory Items</span>
                <strong>{totalInventoryCount}</strong>
              </div>
              <div className="stat-card summary-card">
                <span>Assigned Warehouses</span>
                <strong>{assignedWarehouseCount}</strong>
              </div>
            </div>
          </article>

          <article className="panel-card auditor-panel">
            <h2 className="section-title">Auditor Insights</h2>
            {auditorAssignments.length === 0 ? (
              <p>No auditors found. Create an auditor to assign them to warehouses.</p>
            ) : (
              <div className="auditor-grid">
                {auditorAssignments.map((auditor) => (
                  <div key={auditor.id} className="auditor-card">
                    <h3>{auditor.name}</h3>
                    <p className="auditor-email">{auditor.email}</p>
                    <div className="auditor-meta">
                      <span>{auditor.assignedCount} warehouse{auditor.assignedCount === 1 ? '' : 's'}</span>
                    </div>
                    <div className="auditor-warehouses">
                      <strong>Assigned to:</strong>
                      <p>{auditor.assignedWarehouses.length > 0 ? auditor.assignedWarehouses.map((warehouse) => warehouse.name).join(', ') : 'No assignments yet'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>
        </section>

        <section className="table-section">
          <article className="data-card">
            <h2 className="section-title">Warehouse Summary</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Warehouse</th>
                    <th>Location</th>
                    <th>Assigned Auditor(s)</th>
                    <th>Inventory Items</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {warehouses.length === 0 ? (
                    <tr>
                      <td colSpan={6}>No warehouses created yet.</td>
                    </tr>
                  ) : warehouses.map((warehouse) => (
                    <tr key={warehouse.id}>
                      <td>
                        <div className="id-cell">
                          <span title={warehouse.id}>{warehouse.id.slice(0, 8)}…</span>
                          <button className="copy-button" type="button" onClick={() => copyToClipboard(warehouse.id)}>Copy</button>
                        </div>
                      </td>
                      <td>{warehouse.name}</td>
                      <td>{warehouse.location}</td>
                      <td>{warehouse.auditors && warehouse.auditors.length > 0
                        ? warehouse.auditors.map((assignment) => assignment.user.name).join(', ')
                        : 'Unassigned'}</td>
                      <td>{warehouse.inventories?.length ?? 0}</td>
                      <td>{new Date(warehouse.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="data-card">
            <h2 className="section-title">Audit Tasks</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Task Key</th>
                    <th>Name</th>
                    <th>Warehouse</th>
                    <th>Status</th>
                    <th>Snapshot</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {audits.length === 0 ? (
                    <tr>
                      <td colSpan={7}>No audit tasks created yet.</td>
                    </tr>
                  ) : audits.map((audit) => (
                    <tr key={audit.id}>
                      <td>
                        <div className="id-cell">
                          <span title={audit.id}>{audit.id.slice(0, 8)}…</span>
                          <button className="copy-button" type="button" onClick={() => copyToClipboard(audit.id)}>Copy</button>
                        </div>
                      </td>
                      <td>{audit.taskKey}</td>
                      <td>{audit.name}</td>
                      <td>{audit.warehouseName}</td>
                      <td>{audit.status}</td>
                      <td>{audit.snapshotCreated ? 'Created' : 'Pending'}</td>
                      <td>{new Date(audit.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </section>

        <section className="table-section">
          <article className="data-card">
            <h2 className="section-title">Snapshot Details</h2>
            <div className="input-group">
              <label>
                Audit Task
                <select value={selectedSnapshotTaskId} onChange={(event) => setSelectedSnapshotTaskId(event.target.value)}>
                  <option value="">Select audit task</option>
                  {audits.map((audit) => (
                    <option key={audit.id} value={audit.id}>{audit.taskKey} — {audit.name}</option>
                  ))}
                </select>
              </label>
            </div>
            {snapshotLoading ? (
              <p>Loading snapshot details...</p>
            ) : snapshotDetails.length === 0 ? (
              <p>{selectedSnapshotTaskId ? 'No snapshot details available for this audit task.' : 'Choose an audit task to view snapshot details.'}</p>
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
                      <th>Snapshot Qty</th>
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
                        <td>{snapshot.inventoryId}</td>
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
        </section>

        <section className="table-section">
          <article className="data-card">
            <h2 className="section-title">Inventory Details</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Warehouse</th>
                    <th>SKU</th>
                    <th>Item Name</th>
                    <th>Quantity</th>
                    <th>Shelf Location</th>
                    <th>Last Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {warehouses.flatMap((warehouse) => warehouse.inventories ?? []).length === 0 ? (
                    <tr>
                      <td colSpan={7}>No inventory items available.</td>
                    </tr>
                  ) : warehouses.flatMap((warehouse) => (warehouse.inventories ?? []).map((inventory) => (
                    <tr key={inventory.id}>
                      <td>
                        <div className="id-cell">
                          <span title={inventory.id}>{inventory.id.slice(0, 8)}…</span>
                          <button className="copy-button" type="button" onClick={() => copyToClipboard(inventory.id)}>Copy</button>
                        </div>
                      </td>
                      <td>{warehouse.name}</td>
                      <td>{inventory.sku}</td>
                      <td>{inventory.name}</td>
                      <td>{inventory.quantity}</td>
                      <td>{inventory.shelfLocation}</td>
                      <td>{new Date(inventory.lastUpdatedAt).toLocaleDateString()}</td>
                    </tr>
                  )))}
                </tbody>
              </table>
            </div>
          </article>
        </section>

        <section className="form-grid">
          <article className="form-card">
            <h2>Create Warehouse</h2>
            <form onSubmit={createWarehouse} className="input-group">
              <label>
                Name
                <input value={warehouseForm.name} onChange={(event) => setWarehouseForm({ ...warehouseForm, name: event.target.value })} required />
              </label>
              <label>
                Location
                <input value={warehouseForm.location} onChange={(event) => setWarehouseForm({ ...warehouseForm, location: event.target.value })} required />
              </label>
              <div className="control-footer">
                <button className="button" type="submit">Create Warehouse</button>
              </div>
            </form>
          </article>

          <article className="form-card">
            <h2>Create Auditor</h2>
            <form onSubmit={createAuditor} className="input-group">
              <label>
                Name
                <input value={auditorForm.name} onChange={(event) => setAuditorForm({ ...auditorForm, name: event.target.value })} required />
              </label>
              <label>
                Email
                <input value={auditorForm.email} type="email" onChange={(event) => setAuditorForm({ ...auditorForm, email: event.target.value })} required />
              </label>
              <label>
                Password
                <input value={auditorForm.password} type="password" onChange={(event) => setAuditorForm({ ...auditorForm, password: event.target.value })} required />
              </label>
              <div className="control-footer">
                <button className="button" type="submit">Create Auditor</button>
              </div>
            </form>
          </article>

          <article className="form-card">
            <h2>Assign Auditor</h2>
            <form onSubmit={assignAuditor} className="input-group">
              <label>
                Warehouse
                <select value={assignForm.warehouseId} onChange={(event) => setAssignForm({ ...assignForm, warehouseId: event.target.value })} required>
                  <option value="">Select warehouse</option>
                  {warehouses.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Auditor
                <select value={assignForm.auditorId} onChange={(event) => setAssignForm({ ...assignForm, auditorId: event.target.value })} required>
                  <option value="">Select auditor</option>
                  {auditors.map((auditor) => (
                    <option key={auditor.id} value={auditor.id}>{auditor.name}</option>
                  ))}
                </select>
              </label>
              <div className="control-footer">
                <button className="button" type="submit">Assign Auditor</button>
              </div>
            </form>
          </article>
        </section>

        <section className="form-grid">
          <article className="audit-card">
            <h2>Create Audit Task</h2>
            <form onSubmit={createAudit}>
              <label>
                Name
                <input value={auditForm.name} onChange={(event) => setAuditForm({ ...auditForm, name: event.target.value })} required />
              </label>
              <label>
                Description
                <input value={auditForm.description} onChange={(event) => setAuditForm({ ...auditForm, description: event.target.value })} />
              </label>
              <label>
                Warehouse
                <select value={auditForm.warehouseId} onChange={(event) => setAuditForm({ ...auditForm, warehouseId: event.target.value })} required>
                  <option value="">Select warehouse</option>
                  {warehouses.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Target locations
                <input value={auditForm.targetLocations} onChange={(event) => setAuditForm({ ...auditForm, targetLocations: event.target.value })} placeholder="Aisle_A, Aisle_B" />
              </label>
              <label>
                Target categories
                <input value={auditForm.targetCategories} onChange={(event) => setAuditForm({ ...auditForm, targetCategories: event.target.value })} placeholder="Produce, Dairy" />
              </label>
              <button className="button" type="submit">Create Audit</button>
            </form>
          </article>

          <article className="audit-card">
            <h2>Create Snapshot</h2>
            <form onSubmit={createSnapshot} className="input-group">
              <label>
                Audit Task
                <select value={snapshotTaskId} onChange={(event) => setSnapshotTaskId(event.target.value)} required>
                  <option value="">Select active audit task</option>
                  {audits.map((audit) => (
                    <option key={audit.id} value={audit.id}>{audit.taskKey} — {audit.name} ({audit.id.slice(0, 8)}…)</option>
                  ))}
                </select>
              </label>
              {snapshotTaskId && <div className="info-message">Selected audit task id: {snapshotTaskId}</div>}
              <div className="control-footer">
                <button className="button" type="submit">Create Snapshot</button>
              </div>
            </form>
          </article>

          <article className="audit-card">
            <h2>Download Report</h2>
            <label>
              Audit Task Id
              <input value={reportTaskId} onChange={(event) => setReportTaskId(event.target.value)} placeholder="Audit task UUID" />
            </label>
            <button className="button" type="button" onClick={downloadReport}>Download CSV</button>
          </article>
        </section>

        <section className="form-card">
          <h2>Approve Inventory Adjustment</h2>
          <form onSubmit={approveAdjustment} className="input-group">
            <label>
              Warehouse Id
              <input value={adjustForm.warehouseId} onChange={(event) => setAdjustForm({ ...adjustForm, warehouseId: event.target.value })} required />
            </label>
            <label>
              Inventory Id
              <input value={adjustForm.inventoryId} onChange={(event) => setAdjustForm({ ...adjustForm, inventoryId: event.target.value })} required />
            </label>
            <label>
              Audit Task Id
              <input value={adjustForm.auditTaskId} onChange={(event) => setAdjustForm({ ...adjustForm, auditTaskId: event.target.value })} required />
            </label>
            <label>
              Approved Quantity
              <input value={adjustForm.approvedQuantity} type="number" onChange={(event) => setAdjustForm({ ...adjustForm, approvedQuantity: event.target.value })} required />
            </label>
            <label>
              Reason
              <input value={adjustForm.reason} onChange={(event) => setAdjustForm({ ...adjustForm, reason: event.target.value })} required />
            </label>
            <div className="control-footer">
              <button className="button" type="submit">Approve Adjustment</button>
            </div>
          </form>
        </section>
      </section>
    </main>
  );
}

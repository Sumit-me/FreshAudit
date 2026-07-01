import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useAdminContext } from './AdminLayout';

const apiUrl = import.meta.env.VITE_API_URL;

function getAuthHeaders() {
  const token = localStorage.getItem('freshaudit_token');
  return { Authorization: `Bearer ${token}` };
}

export function AuditTasksPage() {
  const { audits, warehouses, refresh, setMessage, setError } = useAdminContext();
  const copyToClipboard = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setMessage('ID copied to clipboard.');
    } catch (err: any) {
      setError('Could not copy ID to clipboard.');
    }
  };
  const [auditForm, setAuditForm] = useState({ name: '', description: '', warehouseId: '' });
  const [availableLocations, setAvailableLocations] = useState<string[]>([]);
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const updateWarehouseSelection = async (warehouseId: string) => {
    setAuditForm({ ...auditForm, warehouseId });
    setAvailableLocations([]);
    setAvailableCategories([]);
    setSelectedLocations([]);
    setSelectedCategories([]);

    if (!warehouseId) {
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/warehouses/${warehouseId}/targets`, {
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      });
      if (!response.ok) {
        throw new Error('Unable to load warehouse targets');
      }
      const data = await response.json();
      setAvailableLocations(data.locations || []);
      setAvailableCategories(data.categories || []);
    } catch (err: any) {
      setError(err.message || 'Could not load target dropdown values');
    }
  };

  const handleLocationsChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSelectedLocations(Array.from(event.target.selectedOptions, (option) => option.value));
  };

  const handleCategoriesChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategories(Array.from(event.target.selectedOptions, (option) => option.value));
  };

  const createAudit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      await fetch(`${apiUrl}/audits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          name: auditForm.name,
          description: auditForm.description,
          warehouseId: auditForm.warehouseId,
          targetLocations: selectedLocations,
          targetCategories: selectedCategories,
        }),
      });
      setAuditForm({ name: '', description: '', warehouseId: '' });
      setSelectedLocations([]);
      setSelectedCategories([]);
      setAvailableLocations([]);
      setAvailableCategories([]);
      setMessage('Audit task created successfully.');
      refresh();
    } catch (err: any) {
      setError(err.message || 'Could not create audit task.');
    }
  };

  const getStatusClass = (status: string) => {
    const normalized = status.toLowerCase();
    if (normalized === 'active') return 'status-pill status-active';
    if (normalized === 'pending') return 'status-pill status-pending';
    if (normalized === 'completed') return 'status-pill status-completed';
    return 'status-pill';
  };

  return (
    <article className="data-card">
      <h2 className="section-title">Audit Tasks</h2>
      <p className="section-note">Review and manage active, pending, and completed audits.</p>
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
                <td colSpan={7}>No audit tasks available.</td>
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
                <td><span className={getStatusClass(audit.status)}>{audit.status}</span></td>
                <td>{audit.snapshotCreated ? 'Created' : 'Pending'}</td>
                <td>{new Date(audit.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <article className="form-card">
        <h2 className="section-title">Create Audit Task</h2>
        <form onSubmit={createAudit} className="input-group">
          <label>
            Name
            <input
              value={auditForm.name}
              onChange={(event) => setAuditForm({ ...auditForm, name: event.target.value })}
              required
            />
          </label>
          <label>
            Description
            <input
              value={auditForm.description}
              onChange={(event) => setAuditForm({ ...auditForm, description: event.target.value })}
            />
          </label>
          <label>
            Warehouse
            <select
              value={auditForm.warehouseId}
              onChange={(event) => updateWarehouseSelection(event.target.value)}
              required
            >
              <option value="">Select warehouse</option>
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
              ))}
            </select>
          </label>
          <label>
            Target Locations
            <select
              value={selectedLocations}
              onChange={handleLocationsChange}
              multiple
              size={Math.max(3, Math.min(availableLocations.length, 6))}
              disabled={!availableLocations.length}
            >
              {availableLocations.length === 0 ? (
                <option value="">Choose a warehouse to load locations</option>
              ) : availableLocations.map((location) => (
                <option key={location} value={location}>{location}</option>
              ))}
            </select>
            <small>Select one or more shelf locations from the warehouse.</small>
          </label>
          <label>
            Target Categories
            <select
              value={selectedCategories}
              onChange={handleCategoriesChange}
              multiple
              size={Math.max(3, Math.min(availableCategories.length, 6))}
              disabled={!availableCategories.length}
            >
              {availableCategories.length === 0 ? (
                <option value="">Choose a warehouse to load categories</option>
              ) : availableCategories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            <small>Select one or more category values derived from warehouse items.</small>
          </label>
          <div className="control-footer">
            <button className="button" type="submit">Create Audit</button>
          </div>
        </form>
      </article>
      <button className="button button-secondary" type="button" onClick={refresh}>Refresh Audit Tasks</button>
    </article>
  );
}

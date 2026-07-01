import { useState } from 'react';
import { useAdminContext } from './AdminLayout';

const apiUrl = import.meta.env.VITE_API_URL;

function getAuthHeaders() {
  const token = localStorage.getItem('freshaudit_token');
  return { Authorization: `Bearer ${token}` };
}

export function AuditorPage() {
  const { auditors, warehouses, refresh, setMessage, setError } = useAdminContext();
  const [auditorForm, setAuditorForm] = useState({ name: '', email: '', password: '' });
  const [assignForm, setAssignForm] = useState({ warehouseId: '', auditorId: '' });

  const createAuditor = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      await fetch(`${apiUrl}/auth/create-auditor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify(auditorForm),
      });
      setAuditorForm({ name: '', email: '', password: '' });
      setMessage('Auditor created successfully.');
      refresh();
    } catch (err: any) {
      setError(err.message || 'Could not create auditor.');
    }
  };

  const deleteAuditor = async (auditorId: string) => {
    if (!window.confirm('Delete this auditor? This will remove all assignments.')) {
      return;
    }
    setMessage('');
    setError('');
    try {
      await fetch(`${apiUrl}/auth/auditors/${auditorId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      setMessage('Auditor deleted successfully.');
      refresh();
    } catch (err: any) {
      setError(err.message || 'Could not delete auditor.');
    }
  };

  const assignAuditor = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      await fetch(`${apiUrl}/warehouses/${assignForm.warehouseId}/assign-auditor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ auditorId: assignForm.auditorId }),
      });
      setAssignForm({ warehouseId: '', auditorId: '' });
      setMessage('Auditor assigned successfully.');
      refresh();
    } catch (err: any) {
      setError(err.message || 'Could not assign auditor.');
    }
  };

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

  return (
    <article className="data-card">
      <h2 className="section-title">Auditor Management</h2>
      <p className="section-note">Track auditors, their assignments, and current warehouse coverage.</p>
      <div className="auditor-grid page-auditor-grid">
        {auditorAssignments.length === 0 ? (
          <div className="info-card">No auditors found. Create an auditor to assign them to warehouses.</div>
        ) : auditorAssignments.map((auditor) => (
          <div key={auditor.id} className="auditor-card">
            <div className="auditor-card-header">
              <div>
                <h3>{auditor.name}</h3>
                <p className="auditor-email">{auditor.email}</p>
              </div>
              <button className="button button-danger auditor-delete-button" type="button" onClick={() => deleteAuditor(auditor.id)}>
                Delete Auditor
              </button>
            </div>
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
      <div className="form-grid">
        <article className="form-card">
          <h2 className="section-title">Create Auditor</h2>
          <form onSubmit={createAuditor} className="input-group">
            <label>
              Name
              <input
                value={auditorForm.name}
                onChange={(event) => setAuditorForm({ ...auditorForm, name: event.target.value })}
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={auditorForm.email}
                onChange={(event) => setAuditorForm({ ...auditorForm, email: event.target.value })}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={auditorForm.password}
                onChange={(event) => setAuditorForm({ ...auditorForm, password: event.target.value })}
                required
              />
            </label>
            <div className="control-footer">
              <button className="button" type="submit">Create Auditor</button>
            </div>
          </form>
        </article>

        <article className="form-card">
          <h2 className="section-title">Assign Auditor</h2>
          <form onSubmit={assignAuditor} className="input-group">
            <label>
              Warehouse
              <select
                value={assignForm.warehouseId}
                onChange={(event) => setAssignForm({ ...assignForm, warehouseId: event.target.value })}
                required
              >
                <option value="">Select warehouse</option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
                ))}
              </select>
            </label>
            <label>
              Auditor
              <select
                value={assignForm.auditorId}
                onChange={(event) => setAssignForm({ ...assignForm, auditorId: event.target.value })}
                required
              >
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
      </div>
      <button className="button button-secondary" type="button" onClick={refresh}>Refresh Auditors</button>
    </article>
  );
}

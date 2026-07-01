import { useState } from 'react';
import { useAdminContext } from './AdminLayout';

const apiUrl = import.meta.env.VITE_API_URL;

function getAuthHeaders() {
  const token = localStorage.getItem('freshaudit_token');
  return { Authorization: `Bearer ${token}` };
}

export function InventoryPage() {
  const { warehouses, audits, refresh, setMessage, setError } = useAdminContext();
  const copyToClipboard = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setMessage('ID copied to clipboard.');
    } catch (err: any) {
      setError('Could not copy ID to clipboard.');
    }
  };
  const [adjustForm, setAdjustForm] = useState({ warehouseId: '', inventoryId: '', auditTaskId: '', approvedQuantity: '', reason: '' });

  const allInventories = warehouses.flatMap((warehouse) =>
    (warehouse.inventories ?? []).map((inventory) => ({
      ...inventory,
      warehouseName: warehouse.name,
    }))
  );

  const approveAdjustment = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      await fetch(`${apiUrl}/warehouses/${adjustForm.warehouseId}/inventory/${adjustForm.inventoryId}/approve-adjustment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          auditTaskId: adjustForm.auditTaskId,
          approvedQuantity: Number(adjustForm.approvedQuantity),
          reason: adjustForm.reason,
        }),
      });
      setAdjustForm({ warehouseId: '', inventoryId: '', auditTaskId: '', approvedQuantity: '', reason: '' });
      setMessage('Inventory adjustment approved successfully.');
      refresh();
    } catch (err: any) {
      setError(err.message || 'Could not approve adjustment.');
    }
  };

  const deleteInventoryItem = async (warehouseId: string, inventoryId: string) => {
    if (!window.confirm('Delete this inventory item?')) {
      return;
    }
    setMessage('');
    setError('');
    try {
      await fetch(`${apiUrl}/warehouses/${warehouseId}/inventory/${inventoryId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      setMessage('Inventory item deleted successfully.');
      refresh();
    } catch (err: any) {
      setError(err.message || 'Could not delete inventory item.');
    }
  };

  const selectedWarehouse = warehouses.find((warehouse) => warehouse.id === adjustForm.warehouseId);
  const inventoryOptions = selectedWarehouse?.inventories ?? [];

  return (
    <article className="data-card">
      <h2 className="section-title">Inventory Management</h2>
      <p className="section-note">Track and review current inventory levels across all warehouses.</p>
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
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {allInventories.length === 0 ? (
              <tr>
                <td colSpan={8}>No inventory items found.</td>
              </tr>
            ) : allInventories.map((inventory) => (
              <tr key={inventory.id}>
                <td>
                  <div className="id-cell">
                    <span title={inventory.id}>{inventory.id.slice(0, 8)}…</span>
                    <button className="copy-button" type="button" onClick={() => copyToClipboard(inventory.id)}>Copy</button>
                  </div>
                </td>
                <td>{inventory.warehouseName}</td>
                <td>{inventory.sku}</td>
                <td>{inventory.name}</td>
                <td>{inventory.quantity}</td>
                <td>{inventory.shelfLocation}</td>
                <td>{new Date(inventory.lastUpdatedAt).toLocaleDateString()}</td>
                <td>
                  <button className="button button-danger" type="button" onClick={() => deleteInventoryItem(inventory.warehouseId, inventory.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <article className="form-card">
        <h2 className="section-title">Approve Inventory Adjustment</h2>
        <form onSubmit={approveAdjustment} className="input-group">
          <label>
            Warehouse
            <select
              value={adjustForm.warehouseId}
              onChange={(event) => setAdjustForm({ ...adjustForm, warehouseId: event.target.value, inventoryId: '' })}
              required
            >
              <option value="">Select warehouse</option>
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
              ))}
            </select>
          </label>
          <label>
            Inventory Item
            <select
              value={adjustForm.inventoryId}
              onChange={(event) => setAdjustForm({ ...adjustForm, inventoryId: event.target.value })}
              required
              disabled={!adjustForm.warehouseId}
            >
              <option value="">Select inventory item</option>
              {inventoryOptions.map((inventory) => (
                <option key={inventory.id} value={inventory.id}>{inventory.sku} — {inventory.name}</option>
              ))}
            </select>
          </label>
          <label>
            Audit Task
            <select
              value={adjustForm.auditTaskId}
              onChange={(event) => setAdjustForm({ ...adjustForm, auditTaskId: event.target.value })}
              required
            >
              <option value="">Select audit task</option>
              {audits.map((audit) => (
                <option key={audit.id} value={audit.id}>{audit.taskKey} — {audit.name}</option>
              ))}
            </select>
          </label>
          <label>
            Approved Quantity
            <input
              type="number"
              value={adjustForm.approvedQuantity}
              onChange={(event) => setAdjustForm({ ...adjustForm, approvedQuantity: event.target.value })}
              required
            />
          </label>
          <label>
            Reason
            <input
              value={adjustForm.reason}
              onChange={(event) => setAdjustForm({ ...adjustForm, reason: event.target.value })}
              required
            />
          </label>
          <div className="control-footer">
            <button className="button" type="submit">Approve Adjustment</button>
          </div>
        </form>
      </article>

      <button className="button button-secondary" type="button" onClick={refresh}>Refresh Inventory</button>
    </article>
  );
}

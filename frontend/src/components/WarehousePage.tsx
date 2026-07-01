import { useState } from 'react';
import { useAdminContext } from './AdminLayout';

const apiUrl = import.meta.env.VITE_API_URL;

function getAuthHeaders() {
  const token = localStorage.getItem('freshaudit_token');
  return { Authorization: `Bearer ${token}` };
}

export function WarehousePage() {
  const { warehouses, refresh, setMessage, setError } = useAdminContext();
  const copyToClipboard = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setMessage('ID copied to clipboard.');
    } catch (err: any) {
      setError('Could not copy ID to clipboard.');
    }
  };
  const [warehouseForm, setWarehouseForm] = useState({ name: '', location: '' });
  const [itemForm, setItemForm] = useState({ warehouseId: '', sku: '', name: '', quantity: '', shelfLocation: '' });

  const createWarehouse = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      await fetch(`${apiUrl}/warehouses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify(warehouseForm),
      });
      setWarehouseForm({ name: '', location: '' });
      setMessage('Warehouse created successfully.');
      refresh();
    } catch (err: any) {
      setError(err.message || 'Could not create warehouse.');
    }
  };

  const createInventoryItem = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    if (!itemForm.warehouseId) {
      setError('Select a warehouse first.');
      return;
    }
    try {
      await fetch(`${apiUrl}/warehouses/${itemForm.warehouseId}/inventory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          sku: itemForm.sku,
          name: itemForm.name,
          quantity: Number(itemForm.quantity),
          shelfLocation: itemForm.shelfLocation,
        }),
      });
      setItemForm({ warehouseId: '', sku: '', name: '', quantity: '', shelfLocation: '' });
      setMessage('Inventory item added successfully.');
      refresh();
    } catch (err: any) {
      setError(err.message || 'Could not add inventory item.');
    }
  };

  const deleteWarehouse = async (warehouseId: string) => {
    if (!window.confirm('Delete this warehouse and all related inventory and assignments?')) {
      return;
    }
    setMessage('');
    setError('');
    try {
      await fetch(`${apiUrl}/warehouses/${warehouseId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      setMessage('Warehouse deleted successfully.');
      refresh();
    } catch (err: any) {
      setError(err.message || 'Could not delete warehouse.');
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

  const inventoryItems = warehouses.flatMap((warehouse) =>
    (warehouse.inventories ?? []).map((inventory) => ({
      ...inventory,
      warehouseName: warehouse.name,
      warehouseId: warehouse.id,
    }))
  );

  return (
    <article className="data-card">
      <h2 className="section-title">Warehouse Management</h2>
      <p className="section-note">Overview of warehouses and auditor assignments.</p>
      <section className="form-grid">
        <article className="form-card">
          <h2 className="section-title">Create Warehouse</h2>
          <form onSubmit={createWarehouse} className="input-group">
            <label>
              Warehouse Name
              <input
                value={warehouseForm.name}
                onChange={(event) => setWarehouseForm({ ...warehouseForm, name: event.target.value })}
                required
              />
            </label>
            <label>
              Location
              <input
                value={warehouseForm.location}
                onChange={(event) => setWarehouseForm({ ...warehouseForm, location: event.target.value })}
                required
              />
            </label>
            <div className="control-footer">
              <button className="button" type="submit">Add Warehouse</button>
            </div>
          </form>
        </article>

        <article className="form-card">
          <h2 className="section-title">Add Warehouse Item</h2>
          <form onSubmit={createInventoryItem} className="input-group">
            <label>
              Warehouse
              <select
                value={itemForm.warehouseId}
                onChange={(event) => setItemForm({ ...itemForm, warehouseId: event.target.value })}
                required
              >
                <option value="">Select warehouse</option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
                ))}
              </select>
            </label>
            <label>
              SKU
              <input
                value={itemForm.sku}
                onChange={(event) => setItemForm({ ...itemForm, sku: event.target.value })}
                required
              />
            </label>
            <label>
              Item Name
              <input
                value={itemForm.name}
                onChange={(event) => setItemForm({ ...itemForm, name: event.target.value })}
                required
              />
            </label>
            <label>
              Quantity
              <input
                type="number"
                min="0"
                value={itemForm.quantity}
                onChange={(event) => setItemForm({ ...itemForm, quantity: event.target.value })}
                required
              />
            </label>
            <label>
              Shelf Location
              <input
                value={itemForm.shelfLocation}
                onChange={(event) => setItemForm({ ...itemForm, shelfLocation: event.target.value })}
                required
              />
            </label>
            <div className="control-footer">
              <button className="button" type="submit">Add Item</button>
            </div>
          </form>
        </article>
      </section>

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
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {warehouses.length === 0 ? (
              <tr>
                <td colSpan={7}>No warehouses available.</td>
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
                <td>{warehouse.auditors?.map((assignment) => assignment.user.name).join(', ') || 'Unassigned'}</td>
                <td>{warehouse.inventories?.length ?? 0}</td>
                <td>{new Date(warehouse.createdAt).toLocaleDateString()}</td>
                <td>
                  <button className="button button-danger" type="button" onClick={() => deleteWarehouse(warehouse.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <article className="data-card">
        <h2 className="section-title">Warehouse Inventory Items</h2>
        <p className="section-note">View all inventory items grouped by warehouse, with quick delete access.</p>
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
              {inventoryItems.length === 0 ? (
                <tr>
                  <td colSpan={8}>No inventory items available across warehouses.</td>
                </tr>
              ) : inventoryItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="id-cell">
                      <span title={item.id}>{item.id.slice(0, 8)}…</span>
                      <button className="copy-button" type="button" onClick={() => copyToClipboard(item.id)}>Copy</button>
                    </div>
                  </td>
                  <td>{item.warehouseName}</td>
                  <td>{item.sku}</td>
                  <td>{item.name}</td>
                  <td>{item.quantity}</td>
                  <td>{item.shelfLocation}</td>
                  <td>{new Date(item.lastUpdatedAt).toLocaleDateString()}</td>
                  <td>
                    <button
                      className="button button-danger"
                      type="button"
                      onClick={() => deleteInventoryItem(item.warehouseId, item.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      <button className="button button-secondary" type="button" onClick={refresh}>Refresh Warehouses</button>
    </article>
  );
}

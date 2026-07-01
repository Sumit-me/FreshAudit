import { useAdminContext } from './AdminLayout';

export function AdminSummaryPage() {
  const { warehouses, auditors, audits } = useAdminContext();

  const activeAuditCount = audits.filter((audit) => audit.status === 'ACTIVE').length;
  const pendingAuditCount = audits.filter((audit) => audit.status === 'PENDING').length;
  const snapshotCreatedCount = audits.filter((audit) => audit.snapshotCreated).length;
  const totalInventoryCount = warehouses.flatMap((warehouse) => warehouse.inventories ?? []).length;
  const assignedWarehouseCount = warehouses.filter((warehouse) => (warehouse.auditors?.length ?? 0) > 0).length;

  return (
    <article className="panel-card">
      <h2 className="section-title">Admin Summary</h2>
      <div className="summary-grid page-summary-grid">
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
  );
}

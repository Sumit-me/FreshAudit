import { Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './components/LoginPage';
import { Dashboard } from './components/Dashboard';
import { AdminLayout } from './components/AdminLayout';
import { AdminSummaryPage } from './components/AdminSummaryPage';
import { WarehousePage } from './components/WarehousePage';
import { AuditorPage } from './components/AuditorPage';
import { AuditTasksPage } from './components/AuditTasksPage';
import { SnapshotsPage } from './components/SnapshotsPage';
import { InventoryPage } from './components/InventoryPage';
import { AuditorDashboard } from './components/AuditorDashboard';
import './styles/global.css';

function App() {
  return (
    <div className="app-shell">
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="summary" replace />} />
          <Route path="summary" element={<AdminSummaryPage />} />
          <Route path="warehouses" element={<WarehousePage />} />
          <Route path="auditors" element={<AuditorPage />} />
          <Route path="audits" element={<AuditTasksPage />} />
          <Route path="snapshots" element={<SnapshotsPage />} />
          <Route path="inventory" element={<InventoryPage />} />
        </Route>
        <Route path="/auditor" element={<AuditorDashboard />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </div>
  );
}

export default App;

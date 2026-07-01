import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate, useOutletContext } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

interface Warehouse {
  id: string;
  name: string;
  location: string;
  createdAt: string;
  auditors?: Array<{ user: { id: string; name: string; email: string } }>;
  inventories?: Array<{ id: string; sku: string; name: string; quantity: number; warehouseId: string; shelfLocation: string; lastUpdatedAt: string }>;
}

interface Auditor {
  id: string;
  name: string;
  email: string;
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

export interface AdminContext {
  user: User | null;
  warehouses: Warehouse[];
  auditors: Auditor[];
  audits: AuditTask[];
  message: string;
  error: string;
  refresh: () => void;
  setMessage: React.Dispatch<React.SetStateAction<string>>;
  setError: React.Dispatch<React.SetStateAction<string>>;
}

export function useAdminContext() {
  return useOutletContext<AdminContext>();
}

export function AdminLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [auditors, setAuditors] = useState<Auditor[]>([]);
  const [audits, setAudits] = useState<AuditTask[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      const userJson = localStorage.getItem('freshaudit_user');
      if (!userJson) {
        navigate('/login', { replace: true });
        return;
      }

      const currentUser = JSON.parse(userJson) as User;
      setUser(currentUser);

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

  const refresh = () => {
    setMessage('');
    setError('');
    loadData();
  };

  if (!user) {
    return <div className="dashboard-page">Loading admin session...</div>;
  }

  return (
    <main className="dashboard-page">
      <section className="dashboard-shell admin-shell">
        <header className="dashboard-header admin-header">
          <div className="dashboard-title-group">
            <p className="dashboard-subtitle">Central Admin</p>
            <h1>Admin Control Center</h1>
            <p className="dashboard-description">Use the navigation to manage warehouses, auditors, audits, snapshots, and inventory performance.</p>
          </div>
          <div className="dashboard-actions">
            <button className="button button-secondary" type="button" onClick={refresh}>Refresh</button>
            <button className="button logout-button" type="button" onClick={() => { localStorage.removeItem('freshaudit_token'); localStorage.removeItem('freshaudit_user'); navigate('/login', { replace: true }); }}>Logout</button>
          </div>
        </header>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        <div className="admin-layout">
          <aside className="admin-sidebar">
            <nav>
              <NavLink to="summary" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Summary</NavLink>
              <NavLink to="warehouses" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Warehouses</NavLink>
              <NavLink to="auditors" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Auditors</NavLink>
              <NavLink to="audits" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Audit Tasks</NavLink>
              <NavLink to="snapshots" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Snapshots</NavLink>
              <NavLink to="inventory" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Inventory</NavLink>
            </nav>
          </aside>

          <div className="admin-content">
            <Outlet context={{ user, warehouses, auditors, audits, message, error, refresh, setMessage, setError }} />
          </div>
        </div>
      </section>
    </main>
  );
}

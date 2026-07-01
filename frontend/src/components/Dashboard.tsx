import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

export function Dashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const rawUser = localStorage.getItem('freshaudit_user');
    if (!rawUser) {
      navigate('/login', { replace: true });
      return;
    }

    try {
      const user = JSON.parse(rawUser) as { role?: string };
      if (user.role === 'CENTRAL_ADMIN') {
        navigate('/admin', { replace: true });
      } else if (user.role === 'HUB_AUDITOR') {
        navigate('/auditor', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    } catch (error) {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  return (
    <main className="dashboard-page">
      <section className="dashboard-shell">
        <div className="loading-state">Redirecting to the role-specific dashboard…</div>
      </section>
    </main>
  );
}

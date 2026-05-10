import { view } from '@forge/bridge';
import React, { useEffect, useState } from 'react';
import {
  Navigate,
  NavLink,
  Route,
  Routes,
  unstable_HistoryRouter as HistoryRouter,
} from 'react-router-dom';
import OverviewPage from './pages/OverviewPage.jsx';
import RecentIssuesPage from './pages/RecentIssuesPage.jsx';
import TeamPage from './pages/TeamPage.jsx';

const navClass = ({ isActive }) => (isActive ? 'active' : undefined);

export default function App() {
  const [history, setHistory] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const h = await view.createHistory();
      if (!cancelled) setHistory(h);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!history) {
    return (
      <div className="app-shell">
        <p className="loading" style={{ padding: 24 }}>
          Đang khởi tạo router…
        </p>
      </div>
    );
  }

  return (
    <HistoryRouter history={history}>
      <div className="app-shell">
        <aside className="app-sidebar">
          <h1>Project Hub</h1>
          <nav>
            <NavLink to="/overview" className={navClass}>
              Overview
            </NavLink>
            <NavLink to="/recent-issues" className={navClass}>
              Recent Issues
            </NavLink>
            <NavLink to="/team" className={navClass}>
              Team
            </NavLink>
          </nav>
        </aside>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Navigate to="/overview" replace />} />
            <Route path="/overview" element={<OverviewPage />} />
            <Route path="/recent-issues" element={<RecentIssuesPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="*" element={<Navigate to="/overview" replace />} />
          </Routes>
        </main>
      </div>
    </HistoryRouter>
  );
}

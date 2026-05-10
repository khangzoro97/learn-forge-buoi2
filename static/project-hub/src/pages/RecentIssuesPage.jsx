import { invoke } from '@forge/bridge';
import { useEffect, useState } from 'react';
import { useForgeProjectContext } from '../hooks/useForgeProjectContext.js';

function formatCreated(iso) {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export default function RecentIssuesPage() {
  const { loading: ctxLoading, projectKey, error: ctxError } =
    useForgeProjectContext();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!projectKey) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    invoke('getRecentIssues', { projectKey })
      .then((res) => {
        if (!cancelled) setIssues(res?.issues ?? []);
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message || 'Không tải được danh sách issue.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [projectKey]);

  if (ctxLoading) {
    return <p className="loading">Đang tải context…</p>;
  }
  if (ctxError) {
    return <div className="banner-error">{ctxError}</div>;
  }

  return (
    <>
      <h2>Recent Issues</h2>
      <p className="muted">5 issue mới nhất — <code>ORDER BY created DESC</code></p>
      {loading && <p className="loading">Đang tải…</p>}
      {error && <div className="banner-error">{error}</div>}
      {!loading && !error && issues.length === 0 && (
        <p className="muted">Không có issue nào trong project.</p>
      )}
      <div className="card">
        {issues.map((issue) => (
          <div key={issue.key} className="issue-row">
            <span className="issue-key">{issue.key}</span>
            <div>
              <div>{issue.summary || '—'}</div>
              <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                {issue.issueType} · {issue.status} · {issue.assignee} ·{' '}
                {formatCreated(issue.created)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

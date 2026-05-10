import { invoke } from '@forge/bridge';
import { useEffect, useState } from 'react';
import { useForgeProjectContext } from '../hooks/useForgeProjectContext.js';

export default function OverviewPage() {
  const { loading: ctxLoading, projectKey, projectType, error: ctxError } =
    useForgeProjectContext();
  const [count, setCount] = useState(null);
  const [loadingCount, setLoadingCount] = useState(false);
  const [countError, setCountError] = useState(null);

  useEffect(() => {
    if (!projectKey) return;
    let cancelled = false;
    setLoadingCount(true);
    setCountError(null);
    invoke('getProjectIssueCount', { projectKey })
      .then((res) => {
        if (!cancelled) setCount(res?.count ?? 0);
      })
      .catch((e) => {
        if (!cancelled) setCountError(e?.message || 'Không đếm được issue.');
      })
      .finally(() => {
        if (!cancelled) setLoadingCount(false);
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
      <h2>Overview</h2>
      <div className="card">
        <p>
          <strong>Project key:</strong> {projectKey}
        </p>
        <p>
          <strong>Project type:</strong>{' '}
          <span className="muted">{projectType ?? '—'}</span>
        </p>
        <p>
          <strong>Số issues (JQL count):</strong>{' '}
          {loadingCount ? (
            <span className="muted">Đang đếm…</span>
          ) : countError ? (
            <span className="banner-error" style={{ display: 'inline' }}>
              {countError}
            </span>
          ) : (
            <span>{count}</span>
          )}
        </p>
        <p className="muted" style={{ marginBottom: 0, fontSize: 12 }}>
          JQL: <code>project = {projectKey}</code>
        </p>
      </div>
    </>
  );
}

import { invoke } from '@forge/bridge';
import { useEffect, useState } from 'react';
import { useForgeProjectContext } from '../hooks/useForgeProjectContext.js';

export default function TeamPage() {
  const { loading: ctxLoading, projectKey, error: ctxError } =
    useForgeProjectContext();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!projectKey) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    invoke('getTeamAssignees', { projectKey })
      .then((res) => {
        if (!cancelled) setUsers(res?.users ?? []);
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message || 'Không tải được team.');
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
      <h2>Team</h2>
      <p className="muted">
        Người được gán trong 7 ngày gần đây (JQL: assignee không rỗng,{' '}
        <code>updated &gt;= -7d</code>, tối đa 100 issue để gom user).
      </p>
      {loading && <p className="loading">Đang tải…</p>}
      {error && <div className="banner-error">{error}</div>}
      {!loading && !error && users.length === 0 && (
        <p className="muted">Không có assignee nào trong cửa sổ 7 ngày.</p>
      )}
      <ul className="team-list">
        {users.map((u) => (
          <li key={u.accountId}>
            {u.avatarUrls?.['48x48'] ? (
              <img
                className="avatar"
                src={u.avatarUrls['48x48']}
                alt=""
                width={32}
                height={32}
              />
            ) : (
              <span
                className="avatar"
                aria-hidden
                style={{ display: 'inline-block' }}
              />
            )}
            <span>{u.displayName}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

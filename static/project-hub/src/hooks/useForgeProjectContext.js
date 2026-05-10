import { useEffect, useState } from 'react';
import { view } from '@forge/bridge';

/**
 * @returns {{ loading: boolean, projectKey: string | null, projectType: string | null, error: string | null }}
 */
export function useForgeProjectContext() {
  const [state, setState] = useState({
    loading: true,
    projectKey: null,
    projectType: null,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const ctx = await view.getContext();
        const key = ctx?.extension?.project?.key ?? null;
        const type = ctx?.extension?.project?.type ?? null;
        if (!cancelled) {
          setState({
            loading: false,
            projectKey: key,
            projectType: type,
            error: key ? null : 'Không đọc được project từ context.',
          });
        }
      } catch (e) {
        if (!cancelled) {
          setState({
            loading: false,
            projectKey: null,
            projectType: null,
            error: e?.message || 'Không tải được context.',
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

import api, { route } from '@forge/api';

/**
 * @param {string | undefined} key
 * @returns {string}
 */
function validateProjectKey(key) {
  if (!key || typeof key !== 'string' || !/^[A-Za-z][A-Za-z0-9_]*$/.test(key)) {
    throw new Error('Invalid project key');
  }
  return key;
}

/**
 * @param {string} jql
 * @param {number} maxResults
 * @param {string[]} fields
 */
async function searchJira(jql, maxResults, fields) {
  const params = new URLSearchParams({
    jql,
    maxResults: String(maxResults),
    fields: fields.join(','),
  });
  const res = await api.asUser().requestJira(route`/rest/api/3/search?${params}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Jira ${res.status}: ${text}`);
  }
  return res.json();
}

export function registerProjectHubResolvers(resolver) {
  resolver.define('getProjectIssueCount', async ({ payload }) => {
    const projectKey = validateProjectKey(payload?.projectKey);
    const jql = `project = ${projectKey}`;
    const data = await searchJira(jql, 0, ['summary']);
    return { count: data.total ?? 0 };
  });

  resolver.define('getRecentIssues', async ({ payload }) => {
    const projectKey = validateProjectKey(payload?.projectKey);
    const jql = `project = ${projectKey} ORDER BY created DESC`;
    const data = await searchJira(jql, 5, [
      'summary',
      'issuetype',
      'status',
      'assignee',
      'created',
    ]);
    const issues = (data.issues || []).map((issue) => ({
      key: issue.key,
      summary: issue.fields?.summary ?? '',
      issueType: issue.fields?.issuetype?.name ?? '—',
      status: issue.fields?.status?.name ?? '—',
      assignee: issue.fields?.assignee?.displayName ?? 'Unassigned',
      created: issue.fields?.created ?? null,
    }));
    return { issues };
  });

  resolver.define('getTeamAssignees', async ({ payload }) => {
    const projectKey = validateProjectKey(payload?.projectKey);
    const jql = `project = ${projectKey} AND assignee is not EMPTY AND updated >= -7d`;
    const data = await searchJira(jql, 100, ['assignee']);
    const byId = new Map();
    for (const issue of data.issues || []) {
      const a = issue.fields?.assignee;
      if (a?.accountId && !byId.has(a.accountId)) {
        byId.set(a.accountId, {
          accountId: a.accountId,
          displayName: a.displayName ?? a.accountId,
          avatarUrls: a.avatarUrls ?? {},
        });
      }
    }
    return { users: [...byId.values()] };
  });
}

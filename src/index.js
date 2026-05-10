import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const resolver = new Resolver();

/**
 * Map Jira priority name → lozenge appearance + risk label (theo yêu cầu bài).
 */
function riskLozengeFromPriorityName(priorityName) {
  if (!priorityName || typeof priorityName !== 'string') {
    return { label: 'Low Risk', type: 'success' };
  }
  const n = priorityName.trim().toLowerCase();
  if (n === 'highest' || n === 'critical') {
    return { label: 'High Risk', type: 'removed' };
  }
  if (n === 'high') {
    return { label: 'Medium Risk', type: 'moved' };
  }
  if (n === 'medium' || n === 'low' || n === 'lowest') {
    return { label: 'Low Risk', type: 'success' };
  }
  return { label: 'Low Risk', type: 'success' };
}

async function fetchIssueFields(issueKey, fields) {
  const res = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=${fields}`,
    {
      headers: { Accept: 'application/json' },
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Jira ${res.status}: ${errText}`);
  }
  return res.json();
}

resolver.define('getIssueSummary', async ({ payload }) => {
  const issueKey = payload?.issueKey;
  if (!issueKey) {
    throw new Error('Missing issueKey');
  }
  const issue = await fetchIssueFields(
    issueKey,
    'priority,issuetype,assignee,created'
  );
  const f = issue.fields || {};
  return {
    priority: f.priority?.name ?? '—',
    issueType: f.issuetype?.name ?? '—',
    assignee: f.assignee?.displayName ?? 'Unassigned',
    created: f.created ?? null,
  };
});

export const handler = resolver.getDefinitions();

/**
 * dynamicProperties: đọc payload.extension.issue.key, gọi Jira chỉ lấy priority.
 */
export async function dynamicProperties(payload) {
  const issueKey = payload?.extension?.issue?.key;
  if (!issueKey) {
    return {
      status: {
        type: 'lozenge',
        value: { label: 'Low Risk', type: 'success' },
      },
    };
  }

  try {
    const issue = await fetchIssueFields(issueKey, 'priority');
    const priorityName = issue.fields?.priority?.name;
    const { label, type } = riskLozengeFromPriorityName(priorityName);
    return {
      status: {
        type: 'lozenge',
        value: { label, type },
      },
    };
  } catch {
    return {
      status: {
        type: 'lozenge',
        value: { label: 'Low Risk', type: 'success' },
      },
    };
  }
}

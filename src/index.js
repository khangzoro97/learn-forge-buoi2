import api, { route } from '@forge/api';
import { makeResolver } from '@forge/resolver';

function getProjectKey() {
  const key = process.env.JIRA_PROJECT_KEY?.trim();
  if (!key) {
    throw new Error(
      'Chưa cấu hình JIRA_PROJECT_KEY. Chạy: forge variables set --environment development JIRA_PROJECT_KEY YOUR_PROJECT_KEY'
    );
  }
  return key;
}

function toSelectOptions(issuetypes) {
  return (issuetypes || [])
    .filter((t) => !t.subtask)
    .map((t) => ({ label: t.name, value: t.name }));
}

/** Fallback khi createmeta không trả issuetypes (team-managed / quyền / hành vi API). */
async function fetchIssueTypesViaProjectApi(projectKey) {
  const resProj = await api.asUser().requestJira(route`/rest/api/3/project/${projectKey}`, {
    headers: { Accept: 'application/json' },
  });
  const projText = await resProj.text();
  if (!resProj.ok) {
    throw new Error(
      `Không tìm thấy project "${projectKey}" hoặc không có quyền (${resProj.status}). Kiểm tra JIRA_PROJECT_KEY (đúng key viết hoa, ví dụ PROJ): ${projText}`
    );
  }
  const proj = JSON.parse(projText);
  const resIt = await api.asUser().requestJira(
    route`/rest/api/3/issuetype/project?projectId=${proj.id}`,
    { headers: { Accept: 'application/json' } }
  );
  const itText = await resIt.text();
  if (!resIt.ok) {
    throw new Error(`Không đọc issue types từ project (${resIt.status}): ${itText}`);
  }
  const arr = JSON.parse(itText);
  return toSelectOptions(Array.isArray(arr) ? arr : []);
}

export const handler = makeResolver({
  getIssueTypes: async () => {
    const projectKey = getProjectKey();
    const res = await api.asUser().requestJira(
      route`/rest/api/3/issue/createmeta?projectKeys=${projectKey}&expand=projects.issuetypes`,
      { headers: { Accept: 'application/json' } }
    );
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`Không đọc được createmeta (${res.status}): ${text}`);
    }
    const data = JSON.parse(text);
    let issueTypes = [];
    if (data.projects?.length) {
      const raw = data.projects[0].issuetypes || [];
      issueTypes = toSelectOptions(raw);
    }

    if (!issueTypes.length) {
      issueTypes = await fetchIssueTypesViaProjectApi(projectKey);
    }

    if (!issueTypes.length) {
      throw new Error(
        `Project "${projectKey}" không có issue type (hoặc chỉ có sub-task). Kiểm tra cấu hình Jira.`
      );
    }

    return { issueTypes };
  },

  createJiraIssue: async ({ payload }) => {
    const summaryRaw = typeof payload?.summary === 'string' ? payload.summary.trim() : '';
    const issueTypeName = payload?.issueTypeName?.trim();
    if (!summaryRaw) {
      throw new Error('Summary không được để trống.');
    }
    if (!issueTypeName) {
      throw new Error('Chọn Issue Type.');
    }
    const summary =
      summaryRaw.length > 255 ? `${summaryRaw.slice(0, 252)}...` : summaryRaw;
    const projectKey = getProjectKey();
    const body = {
      fields: {
        project: { key: projectKey },
        summary,
        issuetype: { name: issueTypeName },
      },
    };
    const res = await api.asUser().requestJira(route`POST /rest/api/3/issue`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    const responseText = await res.text();
    if (!res.ok) {
      throw new Error(`Tạo issue thất bại (${res.status}): ${responseText}`);
    }
    const created = JSON.parse(responseText);
    return {
      key: created.key,
      id: created.id,
      self: created.self,
    };
  },
});

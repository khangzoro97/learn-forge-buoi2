import ForgeReconciler, {
  Text,
  Heading,
  Stack,
  SectionMessage,
  Spinner,
  useProductContext,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import React, { useEffect, useState } from 'react';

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

const RiskIssueContextPanel = () => {
  const context = useProductContext();
  const issueKey = context?.extension?.issue?.key;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (!issueKey) {
      setLoading(false);
      setError('Không có issue key từ context.');
      return;
    }
    setLoading(true);
    setError(null);
    invoke('getIssueSummary', { issueKey })
      .then((res) => {
        if (!cancelled) {
          setData(res);
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e?.message || 'Không tải được dữ liệu issue.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [issueKey]);

  if (!issueKey) {
    return (
      <SectionMessage appearance="warning" title="Thiếu context">
        <Text>Mở panel trên issue view để xem Risk Score.</Text>
      </SectionMessage>
    );
  }

  if (loading) {
    return (
      <Stack space="space.200">
        <Spinner label="Đang tải thông tin issue" />
      </Stack>
    );
  }

  if (error) {
    return (
      <SectionMessage appearance="error" title="Lỗi">
        <Text>{error}</Text>
      </SectionMessage>
    );
  }

  return (
    <Stack space="space.200">
      <Heading as="h3">Chi tiết issue</Heading>
      <Stack space="space.100">
        <Text>Priority: {data?.priority}</Text>
        <Text>Issue type: {data?.issueType}</Text>
        <Text>Assignee: {data?.assignee}</Text>
        <Text>Ngày tạo: {formatCreated(data?.created)}</Text>
      </Stack>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <RiskIssueContextPanel />
  </React.StrictMode>
);

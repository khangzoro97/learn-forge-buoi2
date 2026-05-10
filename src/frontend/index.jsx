import React, { useCallback, useEffect, useState } from 'react';
import { invoke, router } from '@forge/bridge';
import ForgeReconciler, {
  Button,
  ButtonGroup,
  ErrorMessage,
  Heading,
  Label,
  LinkButton,
  SectionMessage,
  Select,
  Spinner,
  Stack,
  Text,
  TextArea,
  useProductContext,
} from '@forge/react';

const App = () => {
  const productContext = useProductContext();
  const selectedText = productContext?.extension?.selectedText ?? '';
  const siteUrl = productContext?.siteUrl ?? '';

  const [summary, setSummary] = useState('');
  const [issueTypes, setIssueTypes] = useState([]);
  const [issueType, setIssueType] = useState(null);
  const [typesError, setTypesError] = useState('');
  const [typesLoading, setTypesLoading] = useState(true);
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(null);

  useEffect(() => {
    if (selectedText) {
      setSummary(selectedText);
    }
  }, [selectedText]);

  const loadIssueTypes = useCallback(async () => {
    setTypesLoading(true);
    setTypesError('');
    try {
      const { issueTypes: list } = await invoke('getIssueTypes', {});
      setIssueTypes(list || []);
      setIssueType((prev) => (list?.length && !prev ? list[0] : prev));
    } catch (e) {
      setTypesError(e?.message || String(e));
    } finally {
      setTypesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIssueTypes();
  }, [loadIssueTypes]);

  const onSubmit = async () => {
    setSubmitError('');
    if (!summary.trim()) {
      setSubmitError('Nhập summary.');
      return;
    }
    if (!issueType?.value) {
      setSubmitError('Chọn Issue Type.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await invoke('createJiraIssue', {
        summary: summary.trim(),
        issueTypeName: issueType.value,
      });
      setCreated(result);
    } catch (e) {
      setSubmitError(e?.message || String(e));
    } finally {
      setSubmitting(false);
    }
  };

  const browseUrl =
    created?.key && siteUrl ? `${siteUrl.replace(/\/$/, '')}/browse/${created.key}` : '';

  return (
    <Stack space="space.300">
      <Heading as="h2" size="large">
        Create Jira Issue
      </Heading>

      {created ? (
        <SectionMessage appearance="success" title="Đã tạo issue">
          <Text>
            Issue{' '}
            {browseUrl ? (
              <LinkButton
                appearance="link"
                onClick={() => router.open(browseUrl)}
              >
                {created.key}
              </LinkButton>
            ) : (
              created.key
            )}{' '}
            đã được tạo.
          </Text>
        </SectionMessage>
      ) : (
        <>
          {typesError ? (
            <SectionMessage appearance="error" title="Không tải được Issue Type">
              <Text>{typesError}</Text>
            </SectionMessage>
          ) : null}
          {submitError ? <ErrorMessage>{submitError}</ErrorMessage> : null}

          <Stack space="space.100">
            <Label labelFor="issue-summary">Summary</Label>
            <TextArea
              id="issue-summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              minimumRows={3}
              isDisabled={submitting}
            />
          </Stack>

          {typesLoading ? (
            <Stack space="space.100">
              <Text>Issue Type</Text>
              <Spinner label="Đang tải issue types" />
            </Stack>
          ) : (
            <Stack space="space.100">
              <Label labelFor="issue-type">Issue Type</Label>
              <Select
                inputId="issue-type"
                options={issueTypes}
                value={issueType}
                onChange={(opt) => setIssueType(opt)}
                placeholder="Chọn loại issue"
                isDisabled={!issueTypes.length || submitting}
              />
            </Stack>
          )}

          <ButtonGroup>
            <Button
              appearance="primary"
              onClick={onSubmit}
              isDisabled={typesLoading || !!typesError || !issueTypes.length || submitting}
            >
              {submitting ? 'Đang tạo…' : 'Tạo issue'}
            </Button>
          </ButtonGroup>
        </>
      )}
    </Stack>
  );
};

ForgeReconciler.render(<App />);

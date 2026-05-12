import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button,
  Label,
  SectionMessage,
  Stack,
  Text,
  Textfield,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const ConfigurePage = () => {
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    invoke('getConfig')
      .then((config) => {
        setApiKey(config?.apiKey || '');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    try {
      await invoke('saveConfig', { apiKey });
      setMessage({
        appearance: 'success',
        title: 'Saved',
        description: 'API key has been saved to Forge Storage.',
      });
    } catch (error) {
      setMessage({
        appearance: 'error',
        title: 'Save failed',
        description: error?.message || 'Unable to save configuration.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Text>Loading configuration...</Text>;
  }

  return (
    <Stack space="space.200">
      <Text>Enter the API key used by this app.</Text>
      <Label labelFor="api-key">API key</Label>
      <Textfield
        id="api-key"
        name="apiKey"
        value={apiKey}
        onChange={(event) => setApiKey(event.target.value)}
      />
      <Button appearance="primary" onClick={handleSave} isDisabled={saving}>
        Save
      </Button>
      {message && (
        <SectionMessage appearance={message.appearance} title={message.title}>
          <Text>{message.description}</Text>
        </SectionMessage>
      )}
    </Stack>
  );
};

ForgeReconciler.render(<ConfigurePage />);

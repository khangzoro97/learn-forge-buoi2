import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Heading, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const AdminMainPage = () => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    invoke('getConfig')
      .then((data) => {
        setConfig(data || { apiKey: '' });
      })
      .catch((loadError) => {
        setError(loadError?.message || 'Unable to load configuration.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <Text>Loading configuration...</Text>;
  }

  if (error) {
    return <Text>{error}</Text>;
  }

  return (
    <Stack space="space.200">
      <Heading size="medium">Saved configuration</Heading>
      <Text>API key: {config?.apiKey ? config.apiKey : '(not set)'}</Text>
    </Stack>
  );
};

ForgeReconciler.render(<AdminMainPage />);

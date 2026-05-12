import Resolver from '@forge/resolver';
import { kvs } from '@forge/kvs';

const resolver = new Resolver();
const CONFIG_KEY = 'admin-api-config';

resolver.define('getConfig', async () => {
  const config = await kvs.get(CONFIG_KEY);
  return config || { apiKey: '' };
});

resolver.define('saveConfig', async ({ payload }) => {
  const apiKey = payload?.apiKey ?? '';
  await kvs.set(CONFIG_KEY, { apiKey });
  return { success: true };
});

export const handler = resolver.getDefinitions();

# Learn Forge Admin Page

Forge app for Jira with two `jira:adminPage` entries: a main admin page and a configure page (`useAsConfig: true`).

## Modules

| Entry | Manifest key | Resource | Purpose |
| --- | --- | --- | --- |
| Main admin page | `learn-forge-admin-main` | `admin-main-ui` | Reads and displays saved configuration |
| Configure page | `learn-forge-admin-configure` | `admin-configure-ui` | Saves the API key to Forge Key-Value Store |

The configure entry is not shown in the Jira admin sidebar. It is opened from **Manage apps** via the **Configure** button.

## Prerequisites

- Node.js 18+
- [Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/#install-the-forge-cli)
- A Jira Cloud site for development

## Setup

```bash
npm install
forge login
forge register
```

`forge register` creates the app ID in `manifest.yml` if the app is not registered yet.

## Deploy and install

```bash
forge deploy
forge install
```

Choose the Jira site when prompted.

## Verify

1. Open **Settings** → **Apps** → **Manage apps**.
2. Find this app and confirm the **Configure** button is visible.
3. Open **Configure**, enter an API key, and click **Save**.
4. Open **Settings** → **Apps** → **Learn Forge Admin** and confirm the saved API key is displayed.

## Storage

The resolver stores configuration in Forge KVS under the key `admin-api-config`:

```json
{ "apiKey": "your-api-key" }
```

The app requests the `storage:app` scope in `manifest.yml`.

## Useful commands

```bash
npm run lint
forge lint
forge deploy
forge install --upgrade
```

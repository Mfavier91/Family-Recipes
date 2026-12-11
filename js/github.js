// Proposals as GitHub pull requests, straight from the browser.
//
// The editor's token lives only in this browser's localStorage (never in the settings export).
// A proposal = one new branch with one commit containing every changed file, plus a pull request
// against main. Nothing goes live until someone merges the pull request on GitHub.

export const REPO = 'Mfavier91/Family-Recipes';
export const BASE = 'main';

const API = 'https://api.github.com';
const KEY = 'recipes.github.v1';

export function getToken() {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}').token ?? ''; } catch { return ''; }
}

export function setToken(token) {
  if (token) localStorage.setItem(KEY, JSON.stringify({ token: token.trim() }));
  else localStorage.removeItem(KEY);
}

async function api(path, { method = 'GET', body } = {}) {
  const token = getToken();
  if (!token) throw Object.assign(new Error('No GitHub token'), { code: 'no_token' });
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    throw Object.assign(new Error(data?.message ?? `GitHub HTTP ${res.status}`), { status: res.status, code: 'http' });
  }
  return data;
}

// Who the token belongs to, and whether it can write to the repository.
export async function checkAccess() {
  const [user, repo] = await Promise.all([api('/user'), api(`/repos/${REPO}`)]);
  return { login: user.login, canPush: Boolean(repo.permissions?.push) };
}

function decodeBase64Utf8(b64) {
  const bin = atob(b64.replace(/\s+/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

// Current text of a file on main (not the possibly older deployed copy).
export async function readFile(path) {
  const data = await api(`/repos/${REPO}/contents/${encodeURI(path)}?ref=${BASE}`);
  return decodeBase64Utf8(data.content);
}

const slug = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

// files: [{path, content}] — every file is written in one commit on a new branch.
// Returns the pull request's web address.
export async function openPullRequest({ files, title, body, branchHint }) {
  const ref = await api(`/repos/${REPO}/git/ref/heads/${BASE}`);
  const baseSha = ref.object.sha;
  const baseCommit = await api(`/repos/${REPO}/git/commits/${baseSha}`);

  const tree = await api(`/repos/${REPO}/git/trees`, {
    method: 'POST',
    body: {
      base_tree: baseCommit.tree.sha,
      tree: files.map((f) => ({ path: f.path, mode: '100644', type: 'blob', content: f.content })),
    },
  });
  const commit = await api(`/repos/${REPO}/git/commits`, {
    method: 'POST',
    body: { message: `${title}\n\n${body}`.trim(), tree: tree.sha, parents: [baseSha] },
  });

  const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  const branch = `proposta/${slug(branchHint) || 'ricetta'}-${stamp}`;
  await api(`/repos/${REPO}/git/refs`, { method: 'POST', body: { ref: `refs/heads/${branch}`, sha: commit.sha } });

  const pr = await api(`/repos/${REPO}/pulls`, {
    method: 'POST',
    body: { title, body, head: branch, base: BASE },
  });
  return pr.html_url;
}

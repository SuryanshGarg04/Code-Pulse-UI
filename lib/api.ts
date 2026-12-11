import {
  connectDemoWorkspace,
  DEMO_BRANCHES,
  DEMO_CLIENT,
  DEMO_PROFILE,
  DEMO_REPOSITORIES,
  getDemoIndexStatus,
  getDemoRun,
  listAllDemoRuns,
  listDemoConnectedIndexes,
  listDemoRuns,
  simulateDemoPushRun,
} from './demo-data';
import { getSession, saveSession } from './session';
import type {
  AuthClient,
  ConnectRepoPayload,
  ConnectRepoResult,
  PushAnalysisRun,
  RepoIndexStatus,
  SlimGithubBranch,
  SlimGithubProfile,
  SlimGithubRepository,
} from './types';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function requestLive<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const session = getSession();
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  headers.set('x-codepulse-origin', session.apiBaseUrl);
  if (session.accessToken) {
    headers.set('Authorization', `Bearer ${session.accessToken}`);
  }

  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  const response = await fetch(`/api/proxy/${normalizedPath}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const message =
      typeof data === 'object' &&
      data !== null &&
      'message' in data &&
      typeof (data as { message?: unknown }).message === 'string'
        ? (data as { message: string }).message
        : Array.isArray((data as { message?: unknown })?.message)
          ? ((data as { message: string[] }).message).join(', ')
          : `Request failed (${response.status})`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export async function getOAuthUrl(): Promise<{ authorizationUrl: string; state: string }> {
  const session = getSession();
  if (session.mode === 'demo') {
    return {
      authorizationUrl: '/auth/callback?code=demo_code&state=demo_state',
      state: 'demo_state',
    };
  }
  return requestLive('/github/oauth/url');
}

export async function completeOAuthCallback(
  code: string,
  state: string,
): Promise<{ accessToken: string; client: AuthClient }> {
  const session = getSession();
  if (session.mode === 'demo' || state === 'demo_state') {
    saveSession({
      ...session,
      mode: 'demo',
      client: DEMO_CLIENT,
      profile: DEMO_PROFILE,
    });
    return { accessToken: 'demo-jwt-token', client: DEMO_CLIENT };
  }

  const query = new URLSearchParams({ code, state }).toString();
  const result = await requestLive<{ accessToken: string; client: AuthClient }>(
    `/github/oauth/callback?${query}`,
  );
  saveSession({
    ...session,
    mode: 'live',
    accessToken: result.accessToken,
    client: result.client,
  });
  return result;
}

export async function fetchMe(): Promise<AuthClient> {
  const session = getSession();
  if (session.mode === 'demo') return DEMO_CLIENT;
  return requestLive<AuthClient>('/auth/me');
}

export async function fetchGithubProfile(): Promise<SlimGithubProfile> {
  const session = getSession();
  if (session.mode === 'demo') return DEMO_PROFILE;
  return requestLive<SlimGithubProfile>('/github/profile');
}

export async function fetchRepositories(
  page = 1,
  perPage = 20,
): Promise<{ items: SlimGithubRepository[]; page: number; perPage: number }> {
  const session = getSession();
  if (session.mode === 'demo') {
    return { items: DEMO_REPOSITORIES, page: 1, perPage };
  }
  return requestLive(`/github/repositories?page=${page}&perPage=${perPage}`);
}

export async function fetchBranches(
  owner: string,
  repo: string,
  page = 1,
  perPage = 100,
): Promise<{ items: SlimGithubBranch[]; page: number; perPage: number }> {
  const session = getSession();
  if (session.mode === 'demo') {
    return {
      items: DEMO_BRANCHES[`${owner}/${repo}`] ?? [
        { name: 'main', protected: true },
      ],
      page: 1,
      perPage,
    };
  }
  return requestLive(
    `/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches?page=${page}&perPage=${perPage}`,
  );
}

export async function fetchIndexStatus(
  owner: string,
  repo: string,
  branch: string,
): Promise<RepoIndexStatus> {
  const session = getSession();
  if (session.mode === 'demo') {
    return getDemoIndexStatus(owner, repo, branch);
  }
  return requestLive(
    `/repo-index/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches/${encodeURIComponent(branch)}/status`,
  );
}

export async function connectWorkspaceBranch(
  payload: ConnectRepoPayload,
): Promise<ConnectRepoResult> {
  const session = getSession();
  if (session.mode === 'demo') {
    return connectDemoWorkspace(payload);
  }
  return requestLive('/repo-index/connect', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchBranchRuns(
  owner: string,
  repo: string,
  branch: string,
): Promise<PushAnalysisRun[]> {
  const session = getSession();
  if (session.mode === 'demo') {
    return listDemoRuns(owner, repo, branch);
  }
  return requestLive(
    `/analysis/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches/${encodeURIComponent(branch)}/runs`,
  );
}

export async function fetchRunDetail(
  owner: string,
  repo: string,
  runId: string,
): Promise<PushAnalysisRun | null> {
  const session = getSession();
  if (session.mode === 'demo') {
    return getDemoRun(owner, repo, runId);
  }
  return requestLive(
    `/analysis/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/runs/${encodeURIComponent(runId)}`,
  );
}

export function getDemoDashboardSnapshot(): {
  indexes: RepoIndexStatus[];
  runs: PushAnalysisRun[];
} {
  return {
    indexes: listDemoConnectedIndexes(),
    runs: listAllDemoRuns(),
  };
}

export function triggerDemoPushAnalysis(
  owner: string,
  repo: string,
  branch: string,
): PushAnalysisRun {
  return simulateDemoPushRun(owner, repo, branch);
}

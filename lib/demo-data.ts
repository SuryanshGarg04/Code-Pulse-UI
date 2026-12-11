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

export const DEMO_CLIENT: AuthClient = {
  _id: '6759a100f0b4d12a88c10001',
  email: 'suryansh@codepulse.dev',
  provider: 'github',
  githubId: '9824107',
  githubUsername: 'suryansh-dev',
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
};

export const DEMO_PROFILE: SlimGithubProfile = {
  id: 9824107,
  login: 'suryansh-dev',
  name: 'Suryansh Garg',
  avatarUrl: 'https://avatars.githubusercontent.com/u/9919?s=200&v=4',
};

export const DEMO_REPOSITORIES: SlimGithubRepository[] = [
  {
    fullName: 'suryansh-dev/Code-Pulse-V1',
    owner: 'suryansh-dev',
    name: 'Code-Pulse-V1',
    private: false,
    defaultBranch: 'main',
    updatedAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
  {
    fullName: 'suryansh-dev/checkout-edge-api',
    owner: 'suryansh-dev',
    name: 'checkout-edge-api',
    private: true,
    defaultBranch: 'main',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
  },
  {
    fullName: 'suryansh-dev/vector-ingest-worker',
    owner: 'suryansh-dev',
    name: 'vector-ingest-worker',
    private: false,
    defaultBranch: 'main',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 29).toISOString(),
  },
  {
    fullName: 'suryansh-dev/fleet-telemetry-ui',
    owner: 'suryansh-dev',
    name: 'fleet-telemetry-ui',
    private: true,
    defaultBranch: 'develop',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
  },
];

export const DEMO_BRANCHES: Record<string, SlimGithubBranch[]> = {
  'suryansh-dev/Code-Pulse-V1': [
    { name: 'main', protected: true, commitSha: '8f3a91c2b4e7d018f22a0d3c65e4198a77b12c44' },
    { name: 'feat/langgraph-v2', protected: false, commitSha: 'd19c4b0e881a72ff309c1e5a44d82b0134f99a12' },
    { name: 'fix/webhook-hmac', protected: false, commitSha: 'a4402f9b119e3c78d112ab44590c82e711f03b88' },
  ],
  'suryansh-dev/checkout-edge-api': [
    { name: 'main', protected: true, commitSha: '4c81e09a223b7f1190c54d2a8e19f300b21a7c55' },
    { name: 'staging', protected: false, commitSha: '71bd309f8a124e5502a89c1130f4e8b766c21d09' },
  ],
  'suryansh-dev/vector-ingest-worker': [
    { name: 'main', protected: true, commitSha: '992e14a0c3b81f72654d8a1120e49c33b70f5e18' },
    { name: 'perf/batch-embed', protected: false, commitSha: '5510bc77a9e23f4108b22c9910e3d47a88f12b03' },
  ],
  'suryansh-dev/fleet-telemetry-ui': [
    { name: 'develop', protected: false, commitSha: '3b19f02a8c441e7d9022ab1133c48e9920f17a66' },
    { name: 'main', protected: true, commitSha: '11a8c33d09e41b277890c1234a56b789c012d345' },
  ],
};

export const INITIAL_INDEX_STATUSES: Record<string, RepoIndexStatus> = {
  'suryansh-dev/Code-Pulse-V1::main': {
    owner: 'suryansh-dev',
    repo: 'Code-Pulse-V1',
    branch: 'main',
    repoId: 'suryansh-dev/Code-Pulse-V1',
    status: 'ready',
    indexedSha: '8f3a91c2b4e7d018f22a0d3c65e4198a77b12c44',
    fileCount: 47,
    chunkCount: 312,
    lastIndexedAt: new Date(Date.now() - 1000 * 60 * 16).toISOString(),
    webhookId: 509182731,
    webhookUrl: 'https://codepulse.ngrok.app/api/v1/github/webhook',
  },
  'suryansh-dev/checkout-edge-api::main': {
    owner: 'suryansh-dev',
    repo: 'checkout-edge-api',
    branch: 'main',
    repoId: 'suryansh-dev/checkout-edge-api',
    status: 'partial',
    indexedSha: '4c81e09a223b7f1190c54d2a8e19f300b21a7c55',
    fileCount: 500,
    chunkCount: 2840,
    lastIndexedAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    webhookId: 509182884,
    webhookUrl: 'https://codepulse.ngrok.app/api/v1/github/webhook',
  },
  'suryansh-dev/vector-ingest-worker::main': {
    owner: 'suryansh-dev',
    repo: 'vector-ingest-worker',
    branch: 'main',
    repoId: 'suryansh-dev/vector-ingest-worker',
    status: 'ready',
    indexedSha: '992e14a0c3b81f72654d8a1120e49c33b70f5e18',
    fileCount: 29,
    chunkCount: 186,
    lastIndexedAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
    webhookId: 509183012,
    webhookUrl: 'https://codepulse.ngrok.app/api/v1/github/webhook',
  },
};

export const INITIAL_RUNS: PushAnalysisRun[] = [
  {
    _id: 'run_8f3a91c201',
    userId: DEMO_CLIENT._id,
    owner: 'suryansh-dev',
    repo: 'Code-Pulse-V1',
    branch: 'main',
    beforeSha: '2e10a44d91b77c02e3a1f09b4455d123e77c9011',
    afterSha: '8f3a91c2b4e7d018f22a0d3c65e4198a77b12c44',
    status: 'completed',
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    finalReport: {
      owner: 'suryansh-dev',
      repo: 'Code-Pulse-V1',
      branch: 'main',
      beforeSha: '2e10a44d91b77c02e3a1f09b4455d123e77c9011',
      afterSha: '8f3a91c2b4e7d018f22a0d3c65e4198a77b12c44',
      overallSummary: 'Found 5 issues (high: 1, medium: 2, low: 2).',
      summary: 'Found 5 issues (high: 1, medium: 2, low: 2).',
      relatedContextCount: 34,
      relatedContextPaths: [
        'src/repo-rag/indexing/indexing.service.ts',
        'src/github/github.service.ts',
        'src/analysis/langgraph/node/assembler.node.ts',
        'src/analysis/langgraph/node/retriever.node.ts',
        'src/repo-rag/retrieval/context-assembler.ts',
        'src/auth/guards/jwt-auth.guard.ts',
      ],
      bugDetectionPromptAddendum:
        'Focus bug detection on async webhook compare error paths, null commit fields in push payloads, and duplicate index state transitions.',
      counts: {
        severity: { high: 1, medium: 2, low: 2 },
        domain: { quality: 2, security: 1, performance: 1, bugDetection: 2 },
      },
      domainReports: {
        quality: {
          domain: 'quality',
          rating: 4,
          summary:
            'Pipeline nodes are modular and cleanly separated; minor duplication exists in error-status persistence across indexing and analysis services.',
          weakAreas: ['Error state cleanup between IndexingService and AnalysisService'],
          findings: [
            {
              file: 'src/analysis/analysis.service.ts',
              issue: 'Duplicate console error formatting and status update block in analyzePush catch handler.',
              severity: 'low',
              suggestion: 'Extract a markRunFailed helper to keep error persistence consistent.',
            },
            {
              file: 'src/repo-rag/indexing/indexing.service.ts',
              issue: 'Batch size constant (10) is hardcoded inside runFullIndexForUserId.',
              severity: 'low',
              suggestion: 'Promote batch concurrency to a named configuration constant.',
            },
          ],
        },
        security: {
          domain: 'security',
          rating: 3,
          summary:
            'Webhook HMAC validation uses timingSafeEqual properly, though getIndexStatus lacks user ownership verification on the queried branch.',
          weakAreas: ['Missing tenant check on getIndexStatus endpoint'],
          findings: [
            {
              file: 'src/repo-rag/indexing/indexing.controller.ts',
              issue: 'Missing authz ownership check: getIndexStatus returns repo metadata for any authenticated user without checking indexedByUserId.',
              severity: 'high',
              suggestion: 'Pass req.user.userId to indexingService.getStatus and scope query or verify repo access.',
            },
          ],
        },
        performance: {
          domain: 'performance',
          rating: 4,
          summary:
            'Parallel compare file hydration is efficient; incremental updates process changed files sequentially.',
          weakAreas: ['Sequential file fetch inside runIncrementalUpdate loop'],
          findings: [
            {
              file: 'src/repo-rag/indexing/indexing.service.ts',
              issue: 'Sequential await inside changedPaths loop can stall webhook processing on large pushes.',
              severity: 'medium',
              suggestion: 'Use bounded concurrency (e.g., batches of 5) for incremental GitHub file fetches.',
            },
          ],
        },
        bugDetection: {
          domain: 'bugDetection',
          rating: 4,
          summary:
            'Zero-SHA guards prevent branch creation/deletion crashes; edge-case check needed when compare API returns truncated files.',
          weakAreas: ['Missing handling when GitHub compare truncates >300 files'],
          findings: [
            {
              file: 'src/analysis/analysis.service.ts',
              issue: 'Null dereference or silent omission risk if compare.files is truncated or empty on large merge commits.',
              severity: 'medium',
              suggestion: 'Log warning and fall back to commit diff inspection when compare.files length reaches GitHub cap.',
            },
          ],
        },
      },
      allFindings: [
        {
          file: 'src/repo-rag/indexing/indexing.controller.ts',
          issue: 'Missing authz ownership check: getIndexStatus returns repo metadata for any authenticated user without checking indexedByUserId.',
          severity: 'high',
          suggestion: 'Pass req.user.userId to indexingService.getStatus and scope query or verify repo access.',
        },
        {
          file: 'src/analysis/analysis.service.ts',
          issue: 'Null dereference or silent omission risk if compare.files is truncated or empty on large merge commits.',
          severity: 'medium',
          suggestion: 'Log warning and fall back to commit diff inspection when compare.files length reaches GitHub cap.',
        },
        {
          file: 'src/repo-rag/indexing/indexing.service.ts',
          issue: 'Sequential await inside changedPaths loop can stall webhook processing on large pushes.',
          severity: 'medium',
          suggestion: 'Use bounded concurrency (e.g., batches of 5) for incremental GitHub file fetches.',
        },
        {
          file: 'src/analysis/analysis.service.ts',
          issue: 'Duplicate console error formatting and status update block in analyzePush catch handler.',
          severity: 'low',
          suggestion: 'Extract a markRunFailed helper to keep error persistence consistent.',
        },
        {
          file: 'src/repo-rag/indexing/indexing.service.ts',
          issue: 'Batch size constant (10) is hardcoded inside runFullIndexForUserId.',
          severity: 'low',
          suggestion: 'Promote batch concurrency to a named configuration constant.',
        },
      ],
      findings: [],
    },
  },
  {
    _id: 'run_8f3a91c200',
    userId: DEMO_CLIENT._id,
    owner: 'suryansh-dev',
    repo: 'Code-Pulse-V1',
    branch: 'main',
    beforeSha: '1044c22e91f00a87b33c12e498a771b23c09d112',
    afterSha: '2e10a44d91b77c02e3a1f09b4455d123e77c9011',
    status: 'completed',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    finalReport: {
      owner: 'suryansh-dev',
      repo: 'Code-Pulse-V1',
      branch: 'main',
      beforeSha: '1044c22e91f00a87b33c12e498a771b23c09d112',
      afterSha: '2e10a44d91b77c02e3a1f09b4455d123e77c9011',
      overallSummary: 'Found 2 issues (high: 0, medium: 1, low: 1).',
      summary: 'Found 2 issues (high: 0, medium: 1, low: 1).',
      relatedContextCount: 28,
      relatedContextPaths: [
        'src/analysis/langgraph/graph.ts',
        'src/analysis/langgraph/node/join.node.ts',
        'src/analysis/langgraph/node/security-reviewer.node.ts',
      ],
      counts: {
        severity: { high: 0, medium: 1, low: 1 },
        domain: { quality: 1, security: 0, performance: 0, bugDetection: 1 },
      },
      domainReports: {
        quality: {
          domain: 'quality',
          rating: 5,
          summary: 'Clean TypeScript types and strict LangGraph annotation reducers.',
          findings: [
            {
              file: 'src/analysis/langgraph/node/join.node.ts',
              issue: 'Minor naming inconsistency between weakAreas and prompt addendum builder.',
              severity: 'low',
              suggestion: 'Align helper naming with domainReview terminology.',
            },
          ],
        },
        security: {
          domain: 'security',
          rating: 5,
          summary: 'No injection, auth bypass, or secret exposure patterns found in diff.',
          findings: [],
        },
        performance: {
          domain: 'performance',
          rating: 4,
          summary: 'Parallel domain fan-out keeps end-to-end latency within expected bounds.',
          findings: [],
        },
        bugDetection: {
          domain: 'bugDetection',
          rating: 4,
          summary: 'Solid edge-case coverage; ensure empty weakAreas arrays do not inject blank bullets.',
          findings: [
            {
              file: 'src/analysis/langgraph/node/join.node.ts',
              issue: 'Empty string items in weakAreas can render blank bullet lines in prompt addendum.',
              severity: 'medium',
              suggestion: 'Filter trimmed non-empty strings before joining weakAreas.',
            },
          ],
        },
      },
      allFindings: [
        {
          file: 'src/analysis/langgraph/node/join.node.ts',
          issue: 'Empty string items in weakAreas can render blank bullet lines in prompt addendum.',
          severity: 'medium',
          suggestion: 'Filter trimmed non-empty strings before joining weakAreas.',
        },
        {
          file: 'src/analysis/langgraph/node/join.node.ts',
          issue: 'Minor naming inconsistency between weakAreas and prompt addendum builder.',
          severity: 'low',
          suggestion: 'Align helper naming with domainReview terminology.',
        },
      ],
      findings: [],
    },
  },
  {
    _id: 'run_4c81e09a01',
    userId: DEMO_CLIENT._id,
    owner: 'suryansh-dev',
    repo: 'checkout-edge-api',
    branch: 'main',
    beforeSha: '0188e77c90b1234aa12f9900bb4411c2233d4455',
    afterSha: '4c81e09a223b7f1190c54d2a8e19f300b21a7c55',
    status: 'completed',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    finalReport: {
      owner: 'suryansh-dev',
      repo: 'checkout-edge-api',
      branch: 'main',
      beforeSha: '0188e77c90b1234aa12f9900bb4411c2233d4455',
      afterSha: '4c81e09a223b7f1190c54d2a8e19f300b21a7c55',
      overallSummary: 'Found 4 issues (high: 1, medium: 2, low: 1).',
      summary: 'Found 4 issues (high: 1, medium: 2, low: 1).',
      relatedContextCount: 41,
      relatedContextPaths: [
        'src/orders/orders.service.ts',
        'src/payments/stripe.webhook.ts',
        'src/auth/session.guard.ts',
        'src/db/queries.ts',
      ],
      counts: {
        severity: { high: 1, medium: 2, low: 1 },
        domain: { quality: 1, security: 1, performance: 1, bugDetection: 1 },
      },
      domainReports: {
        quality: {
          domain: 'quality',
          rating: 4,
          summary: 'Order state transitions are explicit and typed.',
          findings: [
            {
              file: 'src/orders/orders.service.ts',
              issue: 'Long checkout confirmation method mixes pricing validation with notification dispatch.',
              severity: 'low',
              suggestion: 'Split notification emission into an event listener.',
            },
          ],
        },
        security: {
          domain: 'security',
          rating: 2,
          summary: 'Redirect callback accepts an unvalidated returnTo query parameter.',
          weakAreas: ['Open redirect on checkout completion callback'],
          findings: [
            {
              file: 'src/payments/stripe.webhook.ts',
              issue: 'Open redirect vulnerability: unvalidated returnTo URL is passed directly to res.redirect().',
              severity: 'high',
              suggestion: 'Validate returnTo against an allowlist of relative paths or trusted origins.',
            },
          ],
        },
        performance: {
          domain: 'performance',
          rating: 3,
          summary: 'Line-item tax lookup runs inside a per-item loop.',
          findings: [
            {
              file: 'src/db/queries.ts',
              issue: 'N+1 query pattern fetching tax rates inside orderItems.map().',
              severity: 'medium',
              suggestion: 'Batch-load tax jurisdictions with a single $in query prior to mapping.',
            },
          ],
        },
        bugDetection: {
          domain: 'bugDetection',
          rating: 3,
          summary: 'Currency rounding edge case in multi-discount split.',
          findings: [
            {
              file: 'src/orders/orders.service.ts',
              issue: 'Off-by-one cent discrepancy when splitting integer discounts across uneven quantities.',
              severity: 'medium',
              suggestion: 'Allocate remainder cents deterministically to the final line item.',
            },
          ],
        },
      },
      allFindings: [
        {
          file: 'src/payments/stripe.webhook.ts',
          issue: 'Open redirect vulnerability: unvalidated returnTo URL is passed directly to res.redirect().',
          severity: 'high',
          suggestion: 'Validate returnTo against an allowlist of relative paths or trusted origins.',
        },
        {
          file: 'src/db/queries.ts',
          issue: 'N+1 query pattern fetching tax rates inside orderItems.map().',
          severity: 'medium',
          suggestion: 'Batch-load tax jurisdictions with a single $in query prior to mapping.',
        },
        {
          file: 'src/orders/orders.service.ts',
          issue: 'Off-by-one cent discrepancy when splitting integer discounts across uneven quantities.',
          severity: 'medium',
          suggestion: 'Allocate remainder cents deterministically to the final line item.',
        },
        {
          file: 'src/orders/orders.service.ts',
          issue: 'Long checkout confirmation method mixes pricing validation with notification dispatch.',
          severity: 'low',
          suggestion: 'Split notification emission into an event listener.',
        },
      ],
      findings: [],
    },
  },
  {
    _id: 'run_992e14a001',
    userId: DEMO_CLIENT._id,
    owner: 'suryansh-dev',
    repo: 'vector-ingest-worker',
    branch: 'main',
    beforeSha: '7019ab22cc88d112200aabb33445566778899001',
    afterSha: '992e14a0c3b81f72654d8a1120e49c33b70f5e18',
    status: 'completed',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    finalReport: {
      owner: 'suryansh-dev',
      repo: 'vector-ingest-worker',
      branch: 'main',
      beforeSha: '7019ab22cc88d112200aabb33445566778899001',
      afterSha: '992e14a0c3b81f72654d8a1120e49c33b70f5e18',
      overallSummary: 'Found 1 issue (high: 0, medium: 0, low: 1).',
      summary: 'Found 1 issue (high: 0, medium: 0, low: 1).',
      relatedContextCount: 22,
      relatedContextPaths: [
        'src/chunker/splitter.ts',
        'src/embeddings/gemini-batch.ts',
      ],
      counts: {
        severity: { high: 0, medium: 0, low: 1 },
        domain: { quality: 1, security: 0, performance: 0, bugDetection: 0 },
      },
      domainReports: {
        quality: {
          domain: 'quality',
          rating: 5,
          summary: 'Concise streaming batch pipeline with deterministic chunk hashing.',
          findings: [
            {
              file: 'src/chunker/splitter.ts',
              issue: 'JSDoc comment on splitByAstBoundary still references legacy token cap.',
              severity: 'low',
              suggestion: 'Update comment to reflect 768-dim embedding window.',
            },
          ],
        },
        security: { domain: 'security', rating: 5, summary: 'No security risks found.', findings: [] },
        performance: { domain: 'performance', rating: 5, summary: 'Optimal vector batch sizing.', findings: [] },
        bugDetection: { domain: 'bugDetection', rating: 5, summary: 'All boundary cases handled.', findings: [] },
      },
      allFindings: [
        {
          file: 'src/chunker/splitter.ts',
          issue: 'JSDoc comment on splitByAstBoundary still references legacy token cap.',
          severity: 'low',
          suggestion: 'Update comment to reflect 768-dim embedding window.',
        },
      ],
      findings: [],
    },
  },
];

interface DemoState {
  indexes: Record<string, RepoIndexStatus>;
  runs: PushAnalysisRun[];
}

const DEMO_STORAGE_KEY = 'codepulse_demo_state_v1';

function readDemoState(): DemoState {
  if (typeof window === 'undefined') {
    return { indexes: INITIAL_INDEX_STATUSES, runs: INITIAL_RUNS };
  }
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      return { indexes: INITIAL_INDEX_STATUSES, runs: INITIAL_RUNS };
    }
    const parsed = JSON.parse(raw) as DemoState;
    return {
      indexes: parsed.indexes ?? INITIAL_INDEX_STATUSES,
      runs: parsed.runs ?? INITIAL_RUNS,
    };
  } catch {
    return { indexes: INITIAL_INDEX_STATUSES, runs: INITIAL_RUNS };
  }
}

function writeDemoState(state: DemoState) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
}

export function resetDemoState() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(DEMO_STORAGE_KEY);
}

export function getDemoIndexStatus(
  owner: string,
  repo: string,
  branch: string,
): RepoIndexStatus {
  const state = readDemoState();
  const key = `${owner}/${repo}::${branch}`;
  return (
    state.indexes[key] ?? {
      owner,
      repo,
      branch,
      status: 'missing',
    }
  );
}

export function listDemoConnectedIndexes(): RepoIndexStatus[] {
  const state = readDemoState();
  return Object.values(state.indexes);
}

export function connectDemoWorkspace(payload: ConnectRepoPayload): ConnectRepoResult {
  const [owner = '', repo = ''] = payload.workspace.split('/');
  const branch = payload.branch.trim();
  const state = readDemoState();
  const key = `${owner}/${repo}::${branch}`;
  const branches = DEMO_BRANCHES[`${owner}/${repo}`] ?? [];
  const matched = branches.find((b) => b.name === branch);
  const sha = matched?.commitSha ?? 'c7712e90a44f12b8e0911234567890abcdef1234';
  const webhookUrl =
    payload.webhookUrl?.trim() || 'https://codepulse.ngrok.app/api/v1/github/webhook';
  const webhookId = Math.floor(509180000 + Math.random() * 9000);

  const statusRecord: RepoIndexStatus = {
    owner,
    repo,
    branch,
    repoId: `${owner}/${repo}`,
    status: 'ready',
    indexedSha: sha,
    fileCount: 38,
    chunkCount: 244,
    lastIndexedAt: new Date().toISOString(),
    webhookId,
    webhookUrl,
  };

  state.indexes[key] = statusRecord;
  writeDemoState(state);

  return {
    workspace: `${owner}/${repo}`,
    owner,
    repo,
    branch,
    indexStatus: 'ready',
    indexedSha: sha,
    fileCount: 38,
    chunkCount: 244,
    webhookId,
    webhookUrl,
    message: 'Workspace connected: webhook registered and indexed',
  };
}

export function listDemoRuns(
  owner: string,
  repo: string,
  branch: string,
): PushAnalysisRun[] {
  const state = readDemoState();
  return state.runs
    .filter((r) => r.owner === owner && r.repo === repo && r.branch === branch)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function listAllDemoRuns(): PushAnalysisRun[] {
  const state = readDemoState();
  return [...state.runs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getDemoRun(
  owner: string,
  repo: string,
  runId: string,
): PushAnalysisRun | null {
  const state = readDemoState();
  return (
    state.runs.find(
      (r) => r._id === runId && r.owner === owner && r.repo === repo,
    ) ?? null
  );
}

export function simulateDemoPushRun(
  owner: string,
  repo: string,
  branch: string,
): PushAnalysisRun {
  const state = readDemoState();
  const existing = listDemoRuns(owner, repo, branch);
  const beforeSha =
    existing[0]?.afterSha ??
    getDemoIndexStatus(owner, repo, branch).indexedSha ??
    '1000000000000000000000000000000000000001';
  const afterSha = Array.from({ length: 40 }, () =>
    Math.floor(Math.random() * 16).toString(16),
  ).join('');

  const newRun: PushAnalysisRun = {
    _id: `run_${afterSha.slice(0, 10)}`,
    userId: DEMO_CLIENT._id,
    owner,
    repo,
    branch,
    beforeSha,
    afterSha,
    status: 'completed',
    createdAt: new Date().toISOString(),
    finalReport: {
      owner,
      repo,
      branch,
      beforeSha,
      afterSha,
      overallSummary: 'Found 3 issues (high: 0, medium: 2, low: 1).',
      summary: 'Found 3 issues (high: 0, medium: 2, low: 1).',
      relatedContextCount: 26,
      relatedContextPaths: [
        'src/auth/jwt.strategy.ts',
        'src/github/github.service.ts',
        'src/analysis/langgraph/graph.ts',
        'src/repo-rag/retrieval/retriever.service.ts',
      ],
      bugDetectionPromptAddendum:
        'Verify webhook retry idempotency and empty patch handling on renamed files.',
      counts: {
        severity: { high: 0, medium: 2, low: 1 },
        domain: { quality: 1, security: 0, performance: 1, bugDetection: 1 },
      },
      domainReports: {
        quality: {
          domain: 'quality',
          rating: 4,
          summary: 'Clean module boundaries and concise helper extraction in latest commit.',
          findings: [
            {
              file: 'src/github/github.helpers.ts',
              issue: 'Inline base64 decode guard could be shared across tree and blob readers.',
              severity: 'low',
              suggestion: 'Reuse decodeGithubRepositoryFileContentIfApplicable consistently.',
            },
          ],
        },
        security: {
          domain: 'security',
          rating: 5,
          summary: 'Token encryption and HMAC verification remain intact with zero secret exposure.',
          findings: [],
        },
        performance: {
          domain: 'performance',
          rating: 4,
          summary: 'Incremental vector update touched 3 changed files; consider caching unchanged AST symbols.',
          findings: [
            {
              file: 'src/repo-rag/retrieval/retriever.service.ts',
              issue: 'Duplicate vector similarity query issued when changed files share an import directory.',
              severity: 'medium',
              suggestion: 'Deduplicate candidate query strings before invoking vectorStore.search.',
            },
          ],
        },
        bugDetection: {
          domain: 'bugDetection',
          rating: 4,
          summary: 'Guard renamed files without patch content to avoid empty LLM review prompts.',
          findings: [
            {
              file: 'src/analysis/langgraph/node/input-guard.node.ts',
              issue: 'Pure file renames with empty patch may still pass if baseContent is populated.',
              severity: 'medium',
              suggestion: 'Short-circuit pure renames when patch is empty and content equals baseContent.',
            },
          ],
        },
      },
      allFindings: [
        {
          file: 'src/repo-rag/retrieval/retriever.service.ts',
          issue: 'Duplicate vector similarity query issued when changed files share an import directory.',
          severity: 'medium',
          suggestion: 'Deduplicate candidate query strings before invoking vectorStore.search.',
        },
        {
          file: 'src/analysis/langgraph/node/input-guard.node.ts',
          issue: 'Pure file renames with empty patch may still pass if baseContent is populated.',
          severity: 'medium',
          suggestion: 'Short-circuit pure renames when patch is empty and content equals baseContent.',
        },
        {
          file: 'src/github/github.helpers.ts',
          issue: 'Inline base64 decode guard could be shared across tree and blob readers.',
          severity: 'low',
          suggestion: 'Reuse decodeGithubRepositoryFileContentIfApplicable consistently.',
        },
      ],
      findings: [],
    },
  };

  state.runs.unshift(newRun);
  const key = `${owner}/${repo}::${branch}`;
  if (state.indexes[key]) {
    state.indexes[key] = {
      ...state.indexes[key],
      indexedSha: afterSha,
      lastIndexedAt: new Date().toISOString(),
    };
  }
  writeDemoState(state);
  return newRun;
}

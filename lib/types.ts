export type AuthProvider = 'github';

export interface AuthClient {
  _id: string;
  email: string;
  provider: AuthProvider;
  githubId?: string;
  githubUsername?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SlimGithubProfile {
  id: number;
  login: string;
  name?: string;
  avatarUrl?: string;
}

export interface SlimGithubRepository {
  fullName: string;
  owner: string;
  name: string;
  private: boolean;
  defaultBranch: string;
  updatedAt?: string;
}

export interface SlimGithubBranch {
  name: string;
  protected: boolean;
  commitSha?: string;
}

export type RepoIndexStatusValue =
  | 'pending'
  | 'indexing'
  | 'ready'
  | 'failed'
  | 'partial'
  | 'missing';

export interface RepoIndexStatus {
  owner: string;
  repo: string;
  branch: string;
  repoId?: string;
  status: RepoIndexStatusValue;
  indexedSha?: string;
  fileCount?: number;
  chunkCount?: number;
  lastIndexedAt?: string;
  lastError?: string;
  webhookId?: number;
  webhookUrl?: string;
}

export interface ConnectRepoPayload {
  workspace: string;
  branch: string;
  webhookUrl?: string;
}

export interface ConnectRepoResult {
  workspace: string;
  owner: string;
  repo: string;
  branch: string;
  indexStatus: RepoIndexStatusValue;
  indexedSha?: string;
  fileCount?: number;
  chunkCount?: number;
  webhookId?: number;
  webhookUrl?: string;
  message: string;
}

export type FindingSeverity = 'low' | 'medium' | 'high';

export interface Finding {
  file: string;
  issue: string;
  severity: FindingSeverity;
  suggestion?: string;
}

export type DomainKey = 'quality' | 'security' | 'performance' | 'bugDetection';

export interface DomainReport {
  domain: DomainKey;
  rating: 1 | 2 | 3 | 4 | 5;
  summary: string;
  weakAreas?: string[];
  findings: Finding[];
}

export interface FinalReport {
  owner: string;
  repo: string;
  branch: string;
  beforeSha: string;
  afterSha: string;
  overallSummary: string;
  summary: string;
  domainReports: Partial<Record<DomainKey, DomainReport>>;
  allFindings: Finding[];
  findings: Finding[];
  counts: {
    severity: Record<FindingSeverity, number>;
    domain: Record<DomainKey, number>;
  };
  bugDetectionPromptAddendum?: string;
  relatedContextCount: number;
  relatedContextPaths: string[];
}

export type PushAnalysisRunStatus = 'running' | 'completed' | 'failed';

export interface PushAnalysisRun {
  _id: string;
  userId: string;
  owner: string;
  repo: string;
  branch: string;
  beforeSha: string;
  afterSha: string;
  status: PushAnalysisRunStatus;
  finalReport?: FinalReport;
  error?: string;
  createdAt: string;
  updatedAt?: string;
}

export type SessionMode = 'demo' | 'live';

export interface CodePulseSession {
  mode: SessionMode;
  apiBaseUrl: string;
  accessToken?: string;
  client?: AuthClient;
  profile?: SlimGithubProfile;
}

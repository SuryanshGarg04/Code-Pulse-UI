import { DEMO_CLIENT, DEMO_PROFILE } from './demo-data';
import type { CodePulseSession, SessionMode } from './types';

const SESSION_STORAGE_KEY = 'codepulse_session_v1';
const CONFIGURED_ORIGIN = process.env.NEXT_PUBLIC_CODEPULSE_API_ORIGIN?.trim();

export const DEFAULT_BACKEND_ORIGIN = CONFIGURED_ORIGIN || 'http://localhost:3100';
export const DEFAULT_SESSION_MODE: SessionMode = CONFIGURED_ORIGIN ? 'live' : 'demo';

export function getSession(): CodePulseSession {
  if (typeof window === 'undefined') {
    return {
      mode: DEFAULT_SESSION_MODE,
      apiBaseUrl: DEFAULT_BACKEND_ORIGIN,
      client: DEFAULT_SESSION_MODE === 'demo' ? DEMO_CLIENT : undefined,
      profile: DEFAULT_SESSION_MODE === 'demo' ? DEMO_PROFILE : undefined,
    };
  }

  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return {
        mode: DEFAULT_SESSION_MODE,
        apiBaseUrl: DEFAULT_BACKEND_ORIGIN,
        client: DEFAULT_SESSION_MODE === 'demo' ? DEMO_CLIENT : undefined,
        profile: DEFAULT_SESSION_MODE === 'demo' ? DEMO_PROFILE : undefined,
      };
    }
    const parsed = JSON.parse(raw) as Partial<CodePulseSession>;
    const mode: SessionMode = parsed.mode === 'live' ? 'live' : parsed.mode === 'demo' ? 'demo' : DEFAULT_SESSION_MODE;
    return {
      mode,
      apiBaseUrl: parsed.apiBaseUrl || DEFAULT_BACKEND_ORIGIN,
      accessToken: parsed.accessToken,
      client: mode === 'live' ? parsed.client : parsed.client ?? DEMO_CLIENT,
      profile: mode === 'live' ? parsed.profile : parsed.profile ?? DEMO_PROFILE,
    };
  } catch {
    return {
      mode: DEFAULT_SESSION_MODE,
      apiBaseUrl: DEFAULT_BACKEND_ORIGIN,
      client: DEFAULT_SESSION_MODE === 'demo' ? DEMO_CLIENT : undefined,
      profile: DEFAULT_SESSION_MODE === 'demo' ? DEMO_PROFILE : undefined,
    };
  }
}

export function saveSession(next: CodePulseSession): CodePulseSession {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('codepulse-session-change'));
  }
  return next;
}

export function enterDemoMode(apiBaseUrl?: string): CodePulseSession {
  return saveSession({
    mode: 'demo',
    apiBaseUrl: apiBaseUrl || getSession().apiBaseUrl || DEFAULT_BACKEND_ORIGIN,
    client: DEMO_CLIENT,
    profile: DEMO_PROFILE,
  });
}

export function clearLiveSession(apiBaseUrl?: string): CodePulseSession {
  return saveSession({
    mode: 'live',
    apiBaseUrl: apiBaseUrl || getSession().apiBaseUrl || DEFAULT_BACKEND_ORIGIN,
  });
}

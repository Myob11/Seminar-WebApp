const sessionStorageKey = 'seminar.session';
let currentSession;

export function saveSession(session) {
  const savedSession = {
    user: session.user,
    token: session.token
  };
  localStorage.setItem(sessionStorageKey, JSON.stringify(savedSession));
  currentSession = savedSession;
}

export function getSession() {
  if (currentSession !== undefined) {
    return currentSession;
  }

  const storedSession = localStorage.getItem(sessionStorageKey);
  if (!storedSession) {
    currentSession = null;
    return currentSession;
  }

  let parsedSession;
  try {
    parsedSession = JSON.parse(storedSession);
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }
    localStorage.removeItem(sessionStorageKey);
    currentSession = null;
    return currentSession;
  }

  if (!parsedSession?.user || typeof parsedSession.user !== 'object'
    || typeof parsedSession.token !== 'string' || parsedSession.token.length === 0) {
    localStorage.removeItem(sessionStorageKey);
    currentSession = null;
    return currentSession;
  }

  currentSession = {
    user: parsedSession.user,
    token: parsedSession.token
  };
  return currentSession;
}

export function clearSession() {
  localStorage.removeItem(sessionStorageKey);
  currentSession = null;
}

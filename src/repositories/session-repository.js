let currentSession = null;

export function saveSession(session) {
  currentSession = {
    user: session.user,
    token: session.token
  };
}

export function getSession() {
  return currentSession;
}

export function clearSession() {
  currentSession = null;
}

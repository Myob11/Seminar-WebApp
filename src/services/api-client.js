const configuredApiUrl = import.meta.env.VITE_API_BASE_URL;
const apiBaseUrl = configuredApiUrl
  ? configuredApiUrl.replace(/\/+$/, '')
  : import.meta.env.DEV
    ? ''
    : 'https://backend.kbnet.si';

export async function checkHealth() {
  try {
    const response = await fetch(`${apiBaseUrl}/api/health`, {
      credentials: 'omit'
    });
    if (!response.ok) {
      return false;
    }

    const health = await response.json();
    return health.status === 'ok';
  } catch {
    return false;
  }
}

export async function login(username, password) {
  let response;

  try {
    response = await fetch(`${apiBaseUrl}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'omit',
      body: JSON.stringify({ username, password })
    });
  } catch {
    throw new Error('Could not reach Seminar. Check your connection and try again.');
  }

  let body;
  try {
    body = await response.json();
  } catch {
    throw new Error('Seminar returned an unexpected response. Please try again later.');
  }

  if (!response.ok) {
    throw new Error(body.error?.message || 'Sign in failed. Please try again.');
  }

  if (!body.user || typeof body.token !== 'string') {
    throw new Error('Seminar returned an invalid sign-in response.');
  }

  return body;
}

export async function logout(token) {
  let response;
  try {
    response = await fetch(`${apiBaseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      credentials: 'omit'
    });
  } catch {
    throw new Error('Could not reach Seminar to end your server session.');
  }

  if (!response.ok) {
    let body;
    try {
      body = await response.json();
    } catch {
      body = null;
    }
    throw new Error(body?.error?.message || `Sign out failed (${response.status}).`);
  }
}

export async function loadHomeData(token) {
  const [friends, conversations, friendRequests] = await Promise.all([
    authenticatedGet('/api/friends', token),
    authenticatedGet('/api/conversations/direct', token),
    authenticatedGet('/api/friends/requests/incoming', token)
  ]);

  if (!Array.isArray(friends) || !Array.isArray(conversations) || !Array.isArray(friendRequests)) {
    throw new Error('Seminar returned invalid home screen data.');
  }

  return { friends, conversations, friendRequests };
}

async function authenticatedGet(path, token) {
  let response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      credentials: 'omit'
    });
  } catch {
    throw new Error('Could not reach Seminar. Check your connection and try again.');
  }

  let body;
  try {
    body = await response.json();
  } catch {
    if (response.ok) {
      throw new Error('Seminar returned an unexpected response. Please try again later.');
    }
  }

  if (!response.ok) {
    throw new Error(body?.error?.message || `Request failed (${response.status}).`);
  }

  return body;
}

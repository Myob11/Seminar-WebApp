import { checkHealth, login } from '../services/api.js';
import { saveSession } from '../repositories/session.js';

function loginMarkup() {
  return `
    <main class="login-page">
      <section class="login-content" aria-labelledby="login-heading">
        <div class="lock-illustration" role="img" aria-label="Secure sign in">
          <svg viewBox="0 0 160 190" fill="none" aria-hidden="true">
            <path d="M49 75V49a31 31 0 0 1 62 0v26" stroke="currentColor" stroke-width="11" stroke-linecap="round" />
            <rect x="26" y="69" width="108" height="103" rx="5" fill="#fff" stroke="currentColor" stroke-width="11" />
            <circle cx="80" cy="116" r="13" fill="currentColor" />
          </svg>
        </div>

        <h1 id="login-heading">Welcome Back</h1>
        <p class="server-status checking" id="server-status" role="status" aria-live="polite">
          <span class="server-dot" aria-hidden="true"></span>
          <span class="server-status-text">Checking server</span>
        </p>

        <form class="login-form" id="login-form" novalidate>
          <label class="visually-hidden" for="username">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            autocomplete="username"
            autocapitalize="none"
            spellcheck="false"
            minlength="3"
            maxlength="64"
            pattern="[A-Za-z0-9_]{3,64}"
            placeholder="Username"
            required
          />

          <label class="visually-hidden" for="password">Password</label>
          <div class="password-input">
            <input
              id="password"
              name="password"
              type="password"
              autocomplete="current-password"
              minlength="12"
              maxlength="200"
              placeholder="Password"
              required
            />
            <button
              class="password-toggle"
              id="password-toggle"
              type="button"
              aria-label="Show password"
              aria-pressed="false"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M2.8 12s3.25-6.1 9.2-6.1 9.2 6.1 9.2 6.1-3.25 6.1-9.2 6.1S2.8 12 2.8 12Z" stroke="currentColor" stroke-width="1.8" />
                <circle cx="12" cy="12" r="2.8" stroke="currentColor" stroke-width="1.8" />
              </svg>
            </button>
          </div>

          <p class="form-message" id="form-message" role="status" aria-live="polite"></p>

          <button class="submit-button" id="submit-button" type="submit">
            <span class="button-label">Login</span>
            <span class="button-spinner" aria-hidden="true"></span>
          </button>
        </form>

        <p class="register-prompt">
          <span>Don't have an account?</span>
          <button class="register-link" id="register-link" type="button">Register</button>
        </p>
      </section>
    </main>
  `;
}

export function mountLoginScreen(root) {
  root.innerHTML = loginMarkup();

  const form = root.querySelector('#login-form');
  const usernameInput = root.querySelector('#username');
  const passwordInput = root.querySelector('#password');
  const passwordToggle = root.querySelector('#password-toggle');
  const serverStatus = root.querySelector('#server-status');
  const formMessage = root.querySelector('#form-message');
  const submitButton = root.querySelector('#submit-button');

  checkHealth().then(function(isHealthy) {
    serverStatus.classList.remove('checking');
    serverStatus.classList.add(isHealthy ? 'active' : 'unavailable');
    serverStatus.querySelector('.server-status-text').textContent = isHealthy
      ? 'Server Active'
      : 'Server Unavailable';
  });

  passwordToggle.addEventListener('click', function() {
    const showPassword = passwordInput.type === 'password';
    passwordInput.type = showPassword ? 'text' : 'password';
    passwordToggle.setAttribute('aria-label', showPassword ? 'Hide password' : 'Show password');
    passwordToggle.setAttribute('aria-pressed', String(showPassword));
    passwordInput.focus();
  });

  root.querySelector('#register-link').addEventListener('click', function() {
    showMessage('Account registration is coming soon.', 'info');
  });

  form.addEventListener('submit', async function(event) {
    event.preventDefault();
    showMessage('', '');

    const username = usernameInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!/^[a-z0-9_]{3,64}$/.test(username)) {
      showMessage('Enter a username with 3–64 letters, numbers, or underscores.', 'error');
      usernameInput.focus();
      return;
    }

    if (password.length < 12 || password.length > 200) {
      showMessage('Your password must be between 12 and 200 characters.', 'error');
      passwordInput.focus();
      return;
    }

    setLoading(true);
    try {
      const session = await login(username, password);
      saveSession(session);
      passwordInput.value = '';
      showMessage(`You're signed in as @${session.user.username}.`, 'success');
    } catch (error) {
      showMessage(error.message, 'error');
    } finally {
      setLoading(false);
    }
  });

  function showMessage(text, kind) {
    formMessage.textContent = text;
    formMessage.className = kind ? `form-message ${kind}` : 'form-message';
  }

  function setLoading(isLoading) {
    submitButton.disabled = isLoading;
    form.setAttribute('aria-busy', String(isLoading));
    submitButton.classList.toggle('is-loading', isLoading);
    submitButton.querySelector('.button-label').textContent = isLoading ? 'Signing in' : 'Login';
  }
}

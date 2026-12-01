import { login } from '../services/api.js';
import { saveSession } from '../repositories/session.js';

function brandMark() {
  return `
    <span class="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <path d="M8 9.5h16M8 16h10M8 22.5h7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
        <circle cx="23" cy="21.5" r="4.25" fill="currentColor" />
      </svg>
    </span>
  `;
}

function loginMarkup() {
  return `
    <main class="auth-layout">
      <section class="welcome-panel" aria-labelledby="welcome-heading">
        <div class="welcome-glow welcome-glow-one" aria-hidden="true"></div>
        <div class="welcome-glow welcome-glow-two" aria-hidden="true"></div>
        <div class="welcome-content">
          <a class="brand-lockup" href="/" aria-label="Seminar home">
            ${brandMark()}
            <span>seminar</span>
          </a>

          <div class="welcome-copy">
            <span class="eyebrow"><span class="eyebrow-dot"></span> YOUR SPACE, YOUR CONVERSATIONS</span>
            <h1 id="welcome-heading">A quieter place<br />to <span>connect.</span></h1>
            <p>Catch up with your people in a space designed for meaningful, private conversations.</p>
          </div>

          <div class="privacy-note">
            <span class="privacy-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M12 3.5 19 6v5.3c0 4.2-2.8 7.7-7 9.2-4.2-1.5-7-5-7-9.2V6l7-2.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" />
                <path d="m9 12 2 2 4-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            <span><strong>Private by design</strong><small>Your conversations belong to you.</small></span>
          </div>
        </div>
        <div class="welcome-footer"><span>SEMINAR</span><span>CONNECTION, WITH CARE.</span></div>
      </section>

      <section class="form-panel" aria-labelledby="login-heading">
        <div class="mobile-brand">
          <a class="brand-lockup" href="/" aria-label="Seminar home">
            ${brandMark()}
            <span>seminar</span>
          </a>
        </div>

        <div class="login-card">
          <div class="form-intro">
            <span class="form-kicker">WELCOME BACK</span>
            <h2 id="login-heading">Sign in to Seminar</h2>
            <p>Enter your account details to continue.</p>
          </div>

          <form id="login-form" novalidate>
            <label class="field-label" for="username">Username</label>
            <div class="input-wrap">
              <span class="input-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="8" r="3.3" stroke="currentColor" stroke-width="1.7" />
                  <path d="M5.5 20c.5-3.1 3-5 6.5-5s6 1.9 6.5 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
                </svg>
              </span>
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
                placeholder="Your username"
                required
              />
            </div>

            <div class="password-label-row">
              <label class="field-label" for="password">Password</label>
            </div>
            <div class="input-wrap">
              <span class="input-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="5" y="10" width="14" height="10" rx="2.2" stroke="currentColor" stroke-width="1.7" />
                  <path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
                  <circle cx="12" cy="15" r="1" fill="currentColor" />
                </svg>
              </span>
              <input
                id="password"
                name="password"
                type="password"
                autocomplete="current-password"
                minlength="12"
                maxlength="200"
                placeholder="Enter your password"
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
                  <path d="M3 12s3.2-6 9-6 9 6 9 6-3.2 6-9 6-9-6-9-6Z" stroke="currentColor" stroke-width="1.7" />
                  <circle cx="12" cy="12" r="2.5" stroke="currentColor" stroke-width="1.7" />
                </svg>
              </button>
            </div>

            <p class="form-hint">Usernames are not case-sensitive. Passwords are case-sensitive.</p>
            <p class="form-message" id="form-message" role="status" aria-live="polite"></p>

            <button class="submit-button" id="submit-button" type="submit">
              <span class="button-label">Sign in</span>
              <span class="button-spinner" aria-hidden="true"></span>
              <svg class="button-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </form>

          <div class="form-divider"><span></span><i>SECURE SIGN IN</i><span></span></div>
          <p class="form-footnote">Sign in to access your Seminar account.</p>
        </div>

        <footer class="form-footer">
          <span>© ${new Date().getFullYear()} Seminar</span>
          <span class="status-indicator"><i></i> Private conversations</span>
        </footer>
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
  const message = root.querySelector('#form-message');
  const submitButton = root.querySelector('#submit-button');

  passwordToggle.addEventListener('click', function() {
    const showPassword = passwordInput.type === 'password';
    passwordInput.type = showPassword ? 'text' : 'password';
    passwordToggle.setAttribute('aria-label', showPassword ? 'Hide password' : 'Show password');
    passwordToggle.setAttribute('aria-pressed', String(showPassword));
    passwordInput.focus();
  });

  form.addEventListener('submit', async function(event) {
    event.preventDefault();
    message.textContent = '';
    message.className = 'form-message';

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
    message.textContent = text;
    message.className = `form-message ${kind}`;
  }

  function setLoading(isLoading) {
    submitButton.disabled = isLoading;
    form.setAttribute('aria-busy', String(isLoading));
    submitButton.classList.toggle('is-loading', isLoading);
    submitButton.querySelector('.button-label').textContent = isLoading ? 'Signing in…' : 'Sign in';
  }
}

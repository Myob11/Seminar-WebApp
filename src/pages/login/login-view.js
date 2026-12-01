import { renderLockIcon } from '../../components/lock-icon.js';

export function renderLoginView() {
  return `
    <main class="login-page">
      <section class="login-content" aria-labelledby="login-heading">
        ${renderLockIcon()}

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

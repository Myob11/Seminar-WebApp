import { checkHealth, login } from '../../services/api-client.js';
import { saveSession } from '../../repositories/session-repository.js';
import { renderLoginView } from './login-view.js';

export function mountLoginPage(root, onLoginSuccess, initialMessage = '') {
  root.innerHTML = renderLoginView();

  const form = root.querySelector('#login-form');
  const usernameInput = root.querySelector('#username');
  const passwordInput = root.querySelector('#password');
  const passwordToggle = root.querySelector('#password-toggle');
  const serverStatus = root.querySelector('#server-status');
  const formMessage = root.querySelector('#form-message');
  const submitButton = root.querySelector('#submit-button');

  if (initialMessage) {
    showMessage(initialMessage, 'info');
  }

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
    let authenticated = false;
    try {
      const session = await login(username, password);
      saveSession(session);
      passwordInput.value = '';
      authenticated = true;
    } catch (error) {
      showMessage(error.message, 'error');
    } finally {
      setLoading(false);
    }

    if (authenticated) {
      onLoginSuccess();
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

export function renderLockIcon() {
  return `
    <div class="lock-illustration" role="img" aria-label="Secure sign in">
      <svg viewBox="0 0 160 190" fill="none" aria-hidden="true">
        <path d="M49 75V49a31 31 0 0 1 62 0v26" stroke="currentColor" stroke-width="11" stroke-linecap="round" />
        <rect x="26" y="69" width="108" height="103" rx="5" fill="#fff" stroke="currentColor" stroke-width="11" />
        <circle cx="80" cy="116" r="13" fill="currentColor" />
      </svg>
    </div>
  `;
}

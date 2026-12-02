import { clearSession, getSession } from '../../repositories/session-repository.js';
import { loadHomeData, logout } from '../../services/api-client.js';
import { mountLoginPage } from '../login/login-page.js';

export function mountHomePage(root) {
  const session = getSession();
  if (!session) {
    throw new Error('A signed-in session is required to show the home screen.');
  }

  document.title = 'Seminar';
  root.innerHTML = `
    <div class="home-page">
      <header class="home-toolbar">
        <div class="home-toolbar-inner">
          <h1 class="home-username">${escapeHtml(session.user.username || '')}</h1>
          <div class="home-actions">
            <button class="home-action" id="friend-requests-button" type="button" aria-label="Friend requests" title="Friend requests">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM19 8v6M16 11h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span class="friend-request-badge" id="friend-request-badge" hidden></span>
            </button>
            <div class="home-settings">
              <button class="home-action" id="settings-button" type="button" aria-label="Settings" title="Settings" aria-haspopup="menu" aria-expanded="false">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="currentColor" fill-rule="evenodd" d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.39.12-.59l-1.92-3.32c-.12-.2-.36-.27-.57-.19l-2.39.96c-.5-.38-1.03-.7-1.62-.94L14.4 2.81a.47.47 0 0 0-.46-.39h-3.84a.47.47 0 0 0-.46.39l-.36 2.54c-.59.24-1.12.56-1.62.94l-2.39-.96c-.21-.08-.45-.01-.57.19L2.78 8.91c-.12.2-.07.45.12.59l2.03 1.58c-.05.3-.07.62-.07.94 0 .32.02.64.07.94L2.9 14.54c-.18.14-.23.39-.12.59l1.92 3.32c.12.2.36.27.57.19l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.22.24.39.46.39h3.84c.22 0 .42-.17.46-.39l.36-2.54c.59-.24 1.12-.56 1.62-.94l2.39.96c.21.08.45.01.57-.19l1.92-3.32c.12-.2.07-.45-.12-.59l-2.03-1.58ZM12 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2Z" />
                </svg>
              </button>
              <div class="home-settings-menu" id="settings-menu" role="menu" hidden>
                <button class="home-settings-menu-item" id="settings-unavailable-button" type="button" role="menuitem" disabled>Settings coming soon</button>
                <button class="home-settings-menu-item" id="logout-button" type="button" role="menuitem">Log out</button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main class="home-content" aria-label="Seminar home">
        <section class="home-main" aria-label="Friends and conversations">
          <label class="home-search">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" stroke-width="1.8" />
              <path d="m16 16 4.2 4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            </svg>
            <input id="home-search-input" type="search" autocomplete="off" placeholder="Search friends and chats" aria-label="Search friends and chats" />
          </label>
          <p class="home-notice" id="home-notice" role="status" aria-live="polite"></p>
          <p class="home-load-state" id="home-load-state" role="status" aria-live="polite">Loading conversations…</p>
          <ul class="conversation-list" id="conversation-list" aria-label="Conversations"></ul>
        </section>
      </main>
    </div>
  `;

  const searchInput = root.querySelector('#home-search-input');
  const list = root.querySelector('#conversation-list');
  const loadState = root.querySelector('#home-load-state');
  const requestBadge = root.querySelector('#friend-request-badge');
  const notice = root.querySelector('#home-notice');
  let homeData = null;
  let searchFocused = false;

  searchInput.addEventListener('focus', function() {
    searchFocused = true;
    renderRows();
  });

  searchInput.addEventListener('blur', function() {
    searchFocused = false;
    searchInput.value = '';
    notice.textContent = '';
    renderRows();
  });

  searchInput.addEventListener('input', renderRows);

  root.querySelector('#friend-requests-button').addEventListener('click', function() {
    notice.textContent = 'Friend requests are not available in the browser yet.';
  });

  const settingsButton = root.querySelector('#settings-button');
  const settingsMenu = root.querySelector('#settings-menu');
  settingsButton.addEventListener('click', function() {
    settingsMenu.hidden = !settingsMenu.hidden;
    settingsButton.setAttribute('aria-expanded', String(!settingsMenu.hidden));
    notice.textContent = '';
  });

  root.querySelector('#logout-button').addEventListener('click', async function(event) {
    const button = event.currentTarget;
    button.disabled = true;
    button.textContent = 'Logging out…';

    let message = 'You have been logged out.';
    try {
      await logout(session.token);
    } catch (error) {
      message = `Signed out on this device, but server sign-out could not be confirmed. ${error.message}`;
    }

    clearSession();
    mountLoginPage(root, function() {
      mountHomePage(root);
    }, message);
  });

  loadState.addEventListener('click', function(event) {
    if (event.target.closest('.home-retry-button')) {
      refreshHomeData();
    }
  });
  refreshHomeData();

  function renderRows() {
    if (!homeData) {
      return;
    }

    const rows = getRows(homeData, session.user);
    const query = searchInput.value.trim().toLocaleLowerCase();
    const visibleRows = query
      ? rows.all.filter(function(row) {
        return row.name.toLocaleLowerCase().includes(query);
      })
      : searchFocused
        ? rows.friends
        : rows.conversations;

    if (visibleRows.length === 0) {
      const message = query
        ? 'No people or conversations found.'
        : searchFocused
          ? 'No friends to show yet.'
          : 'No conversations yet. Search for a friend to start chatting.';
      list.innerHTML = `<li class="conversation-empty">${escapeHtml(message)}</li>`;
      return;
    }

    list.innerHTML = visibleRows.map(renderConversation).join('');
    list.querySelectorAll('.conversation-avatar img').forEach(function(image) {
      image.addEventListener('error', function() {
        image.hidden = true;
      }, { once: true });
    });
  }

  async function refreshHomeData() {
    loadState.className = 'home-load-state';
    loadState.textContent = 'Loading conversations…';
    try {
      homeData = await loadHomeData(session.token);
      const pendingRequestCount = homeData.friendRequests.filter(function(request) {
        return request && typeof request.status === 'string'
          && request.status.toLowerCase() === 'pending';
      }).length;
      requestBadge.textContent = pendingRequestCount > 99 ? '99+' : String(pendingRequestCount);
      requestBadge.hidden = pendingRequestCount === 0;
      loadState.textContent = '';
      renderRows();
    } catch (error) {
      loadState.className = 'home-load-state error';
      loadState.textContent = error.message;
      const retryButton = document.createElement('button');
      retryButton.type = 'button';
      retryButton.className = 'home-retry-button';
      retryButton.textContent = 'Try again';
      loadState.append(retryButton);
    }
  }
}

function getRows({ friends, conversations }, currentUser) {
  const conversationRows = [];
  const friendRows = [];
  const friendsById = new Map(friends.filter(Boolean).map(function(friend) {
    return [friend.id, friend];
  }));
  const usersWithConversations = new Set();

  conversations.forEach(function(conversation) {
    if (!conversation || !conversation.id) {
      return;
    }

    const recipient = conversation.recipient || conversation.friend || conversation.other_user;
    const otherParticipant = recipient || (conversation.participants || []).find(function(participant) {
      return participant && participant.id !== currentUser.id;
    });
    const recipientId = conversation.recipient_id || otherParticipant?.id;
    const friend = friendsById.get(otherParticipant?.id || recipientId) || otherParticipant;
    if (!friend?.id || !friend.username) {
      return;
    }

    usersWithConversations.add(friend.id);
    const latestMessage = conversation.last_message || conversation.lastMessage;
    conversationRows.push({
      id: conversation.id,
      name: friend.username,
      profilePicture: friend.profile_picture || friend.profilePicture,
      preview: latestMessage ? 'Encrypted message' : 'No messages yet',
      time: formatTime(latestMessage?.created_at || latestMessage?.createdAt),
      unreadCount: conversation.unread_count || conversation.unreadCount || 0
    });
  });

  friends.forEach(function(friend) {
    if (!friend?.id || !friend.username || usersWithConversations.has(friend.id)) {
      return;
    }
    friendRows.push({
      id: friend.id,
      name: friend.username,
      profilePicture: friend.profile_picture || friend.profilePicture,
      preview: 'Start a conversation',
      time: '',
      unreadCount: 0
    });
  });

  const sortByName = function(left, right) {
    return left.name.localeCompare(right.name);
  };
  conversationRows.sort(sortByName);
  friendRows.sort(sortByName);

  return {
    conversations: conversationRows,
    friends: friendRows,
    all: [...conversationRows, ...friendRows].sort(sortByName)
  };
}

function renderConversation(row) {
  const initial = row.name.trim().charAt(0).toLocaleUpperCase() || '?';
  const imageUrl = getImageUrl(row.profilePicture);
  const avatar = imageUrl
    ? `<span class="conversation-avatar"><span>${escapeHtml(initial)}</span><img src="${escapeHtml(imageUrl)}" alt="" /></span>`
    : `<span class="conversation-avatar">${escapeHtml(initial)}</span>`;
  const unreadCount = Number(row.unreadCount);

  return `
    <li class="conversation-row">
      ${avatar}
      <span class="conversation-copy">
        <span class="conversation-name">${escapeHtml(row.name)}</span>
        <span class="conversation-preview">${escapeHtml(row.preview)}</span>
      </span>
      <span class="conversation-meta">
        <span class="conversation-time">${escapeHtml(row.time)}</span>
        ${unreadCount > 0 ? `<span class="conversation-unread">${unreadCount > 99 ? '99+' : unreadCount}</span>` : ''}
      </span>
    </li>
  `;
}

function formatTime(timestamp) {
  if (!timestamp) {
    return '';
  }
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).format(date);
}

function getImageUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    return '';
  }
  try {
    const url = new URL(value, window.location.origin);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, function(character) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[character];
  });
}

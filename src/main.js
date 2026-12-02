import './styles/login.css';
import { mountLoginPage } from './pages/login/login-page.js';
import { mountHomePage } from './pages/home/home-page.js';
import { getSession } from './repositories/session-repository.js';

const root = document.querySelector('#app');

if (getSession()) {
  mountHomePage(root);
} else {
  mountLoginPage(root, function() {
    mountHomePage(root);
  });
}

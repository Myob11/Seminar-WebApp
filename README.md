# Seminar Frontend

JavaScript web client for Seminar. It is designed to run on
`https://seminar.kbnet.si` and call the backend at
`https://backend.kbnet.si`.

## Source layout

- `index.html` - Vite application shell.
- `src/main.js` - application entry point and global styles.
- `src/pages/login/` - login screen view and page behavior.
- `src/pages/home/` - authenticated home screen with conversation and friend search.
- `src/components/` - reusable interface components.
- `src/services/` - backend API integration.
- `src/repositories/` - client-side session state.
- `src/styles/` - application stylesheets.
- `public/` - static assets served without bundling.

## Development

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

The Vite development server uses port `3001` and proxies `/api` to
`http://127.0.0.1:3000` by default. To use a different backend address, set
`SEMINAR_API_TARGET` before starting the dev server.

For production builds:

```bash
npm run build
```

Set `VITE_API_BASE_URL` to the backend origin when building for deployment.
The backend must allow the deployed frontend origin through CORS.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';

import './styles/variables.css';
import './styles/global.css';

import App from './App.jsx';
import { AppProvider } from './context/AppContext.jsx';

/* =========================================
   PWA: Auto-update Service Worker
   ========================================= */
registerSW({
  immediate: true,
  onNeedRefresh() {
    const ok = window.confirm(
      'نیا ورژن دستیاب ہے۔ اپ ڈیٹ کریں؟\nA new version is available. Update now?'
    );
    if (ok) {
      window.location.reload();
    }
  },
  onOfflineReady() {
    console.log('✅ App is ready for offline use');
  },
  onRegisteredSW(swUrl, registration) {
    console.log('SW registered:', swUrl);
    // ہر گھنٹے بعد نئی ورژن چیک کریں
    if (registration) {
      setInterval(() => {
        registration.update();
      }, 60 * 60 * 1000);
    }
  },
  onRegisterError(error) {
    console.error('SW registration error:', error);
  },
});

/* =========================================
   Mount React App
   ========================================= */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <AppProvider>
        <App />
      </AppProvider>
    </HashRouter>
  </StrictMode>
);
/* Kiosk behavior shared by the operational HTML pages.
 * Fullscreen requires a real user gesture in modern browsers, so enter/re-enter
 * on the next pointer interaction rather than trying to force it on page load.
 */
(() => {
  'use strict';

  const HOME_URL = new URL('./index.html', window.location.href);
  const HOME_PATH = HOME_URL.pathname;
  const LOGIN_SELECTORS = ['#login', '#loginBox'];
  const SWIPE_X_MIN = 80;
  let requestingFullscreen = false;
  let backGuardInstalled = false;
  let touchStart = null;

  const visible = el => {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && el.getClientRects().length > 0;
  };

  const loginVisible = () => LOGIN_SELECTORS.some(selector => visible(document.querySelector(selector)));
  const isHome = () => window.location.pathname === HOME_PATH || window.location.pathname.endsWith('/');
  const inFullscreen = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);

  function enterFullscreen() {
    if (loginVisible() || inFullscreen() || requestingFullscreen) return;
    const root = document.documentElement;
    const request = root.requestFullscreen || root.webkitRequestFullscreen;
    if (!request) return; // Some mobile browsers expose no Fullscreen API.
    requestingFullscreen = true;
    try {
      const result = request.call(root, { navigationUI: 'hide' });
      Promise.resolve(result).catch(() => {}).finally(() => { requestingFullscreen = false; });
    } catch (e) {
      requestingFullscreen = false;
    }
  }

  function returnToHome() {
    if (loginVisible()) return;
    if (isHome()) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      return;
    }
    window.location.replace(HOME_URL.href);
  }

  function installBackGuard() {
    if (backGuardInstalled || isHome() || loginVisible()) return;
    try {
      window.history.pushState({ __kioskHomeGuard: true }, '', window.location.href);
      backGuardInstalled = true;
    } catch (e) {}
  }

  // Login forms remain normal-sized and can still be used without fullscreen.
  installBackGuard();
  const loginObserver = new MutationObserver(() => installBackGuard());
  if (document.body) {
    loginObserver.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['style', 'class', 'hidden']
    });
  }

  // Browser back/edge-swipe on non-home pages returns to the POS start page.
  window.addEventListener('popstate', () => {
    if (loginVisible()) return;
    returnToHome();
  });

  // Fullscreen can only be requested in response to a user gesture. After Esc,
  // the next tap/click restores it (except while a login form is visible).
  const gestureEvent = 'PointerEvent' in window ? 'pointerdown' : 'touchstart';
  document.addEventListener(gestureEvent, enterFullscreen, { capture: true, passive: true });

  // Either horizontal swipe direction returns to the app start page.
  document.addEventListener('touchstart', event => {
    if (loginVisible() || event.touches.length !== 1) {
      touchStart = null;
      return;
    }
    const target = event.target;
    if (target && target.closest && target.closest('input, textarea, select, [contenteditable="true"]')) {
      touchStart = null;
      return;
    }
    const point = event.touches[0];
    touchStart = { x: point.clientX, y: point.clientY };
  }, { capture: true, passive: true });

  document.addEventListener('touchend', event => {
    if (!touchStart || loginVisible() || !event.changedTouches.length) {
      touchStart = null;
      return;
    }
    const point = event.changedTouches[0];
    const dx = point.clientX - touchStart.x;
    const dy = point.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) >= SWIPE_X_MIN && Math.abs(dx) >= Math.abs(dy) * 1.35) returnToHome();
  }, { capture: true, passive: true });

  // Discourage horizontal rubber-band navigation where supported.
  document.documentElement.style.overscrollBehaviorX = 'none';
  if (document.body) document.body.style.overscrollBehaviorX = 'none';
})();

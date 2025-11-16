let navigatorRef = null;

export function setNavigator(navigateFn) {
  navigatorRef = navigateFn;
}

export function navigateTo(path, options = {}) {
  if (typeof navigatorRef === 'function') {
    navigatorRef(path, options);
  } else {
    // Fallback to hash change without full reload
    try {
      window.history.pushState({}, '', path);
    } catch (_) {
      // ignore
    }
  }
}



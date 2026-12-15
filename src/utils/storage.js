const STORAGE_KEY = 'saco_magico_state_v1';
const CONSENT_KEY = 'saco_magico_storage_consent';

export function loadLocalSack() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocalSack(sackData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sackData));
  } catch {
    // Ignorar si el almacenamiento está restringido por el navegador
  }
}

export function clearAllUserData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(CONSENT_KEY);
    window.history.replaceState({}, '', window.location.pathname);
  } catch {
    // Ignorar errores de acceso
  }
}

export function getStorageConsent() {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

export function setStorageConsent(value) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Ignorar
  }
}

export function encodeSackToUrl(sack) {
  const payload = {
    o: sack.ownerName,
    c: sack.bearColor,
    a: sack.bearAccessory,
  };
  const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
  const url = new URL(window.location.href);
  url.searchParams.set('s', encoded);
  return url.toString();
}

export function decodeSackFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('s');
    if (!raw) return null;
    const parsed = JSON.parse(decodeURIComponent(atob(raw)));
    if (!parsed.o) return null;
    return {
      ownerName: String(parsed.o).slice(0, 32),
      bearColor: parsed.c || 'miel',
      bearAccessory: parsed.a || 'bufanda',
    };
  } catch {
    return null;
  }
}
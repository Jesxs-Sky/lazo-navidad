export function parseCurrentRoute() {
  const hash = window.location.hash || '#/';
  const [rawPath, rawQuery] = hash.replace(/^#/, '').split('?');
  const path = rawPath || '/';
  const hashParams = new URLSearchParams(rawQuery || '');
  const searchParams = new URLSearchParams(window.location.search);

  const sackId = hashParams.get('id') || searchParams.get('id');
  const sharedParam = hashParams.get('s') || searchParams.get('s');
  const preview25 =
    hashParams.get('preview') === '25' || searchParams.get('preview') === '25';

  if (path === '/crear') {
    return { view: 'create', sackId: null, sharedParam: null, sectionId: null, preview25 };
  }

  if (path === '/saco' || sackId || sharedParam) {
    return { view: 'sack', sackId, sharedParam, sectionId: null, preview25 };
  }

  if (path === '/como-funciona') {
    return { view: 'landing', sackId: null, sharedParam: null, sectionId: 'como-funciona', preview25 };
  }

  if (path === '/apertura-navidad') {
    return { view: 'landing', sackId: null, sharedParam: null, sectionId: 'apertura-navidad', preview25 };
  }

  return { view: 'landing', sackId: null, sharedParam: null, sectionId: null, preview25 };
}

export function navigateTo(path, { replace = false } = {}) {
  const targetHash = path.startsWith('#') ? path : `#${path}`;
  if (replace) {
    window.history.replaceState(null, '', targetHash);
  } else {
    window.history.pushState(null, '', targetHash);
  }
  window.dispatchEvent(new Event('app:navigate'));
}

export function buildShareableSackUrl(sack) {
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  if (sack?.id) {
    return `${baseUrl}#/saco?id=${encodeURIComponent(sack.id)}`;
  }

  const payload = {
    o: sack.ownerName,
    c: sack.bearColor,
    a: sack.bearAccessory,
  };
  const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
  return `${baseUrl}#/saco?s=${encoded}`;
}
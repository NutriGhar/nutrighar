export function notifyStorefrontCatalogUpdated(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem('nutrighar_catalog_updated', String(Date.now()));
  } catch (error) {
    console.error('Unable to broadcast catalog update between tabs:', error);
  }
  window.dispatchEvent(new Event('nutrighar_catalog_updated'));
}

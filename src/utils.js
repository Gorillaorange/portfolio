export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
export function filterAnime(items, category = '全部', query = '') {
  const needle = query.trim().toLocaleLowerCase();
  return items.filter(item => (category === '全部' || item.tags.includes(category)) &&
    `${item.title} ${item.short} ${(item.aliases || []).join(' ')} ${item.tags.join(' ')}`.toLocaleLowerCase().includes(needle));
}
export function normalizeNotes(value) {
  if (!Array.isArray(value)) return [];
  return value.filter(n => n && typeof n.id === 'string' && typeof n.text === 'string' && typeof n.date === 'string')
    .slice(0, 50).map(n => ({ id: n.id.slice(0, 100), text: n.text.slice(0, 500), date: n.date.slice(0, 30) }));
}
export function loadNotes(storage) {
  try { return normalizeNotes(JSON.parse(storage.getItem('explosion-notes') || '[]')); } catch { return []; }
}

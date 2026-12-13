export const UPDATE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

// Dates are verified publication times, never the date GH Studio checked a tool.
export function getUpdateInfo(update, now = Date.now()) {
  if (!update || typeof update.publishedAt !== 'string') return null;
  const published = Date.parse(update.publishedAt);
  if (!Number.isFinite(published) || published > now) return null;
  return {
    publishedAt: new Date(published).toISOString(),
    date: new Intl.DateTimeFormat('zh-TW', {
      timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(published),
    recent: now < published + UPDATE_WINDOW_MS,
    expiresAt: published + UPDATE_WINDOW_MS
  };
}

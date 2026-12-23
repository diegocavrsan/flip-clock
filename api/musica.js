// Busca de músicas para o roteiro dos noivos. Consulta a iTunes Search API e guarda em cache.
module.exports = async (req, res) => {
  const q = String((req.query && req.query.q) || '').trim().slice(0, 90);
  if (q.length < 2) return res.status(400).json([]);
  try {
    const u = 'https://itunes.apple.com/search?' + new URLSearchParams({ term: q, media: 'music', entity: 'song', country: 'BR', limit: '8' });
    const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64)' } });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=2592000');
    res.status(200).json((j.results || []).filter(x => x.trackName && x.artistName).map(x => ({ t: x.trackName, a: x.artistName, p: x.previewUrl || '', u: x.trackViewUrl || '' })));
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json([]);
  }
};

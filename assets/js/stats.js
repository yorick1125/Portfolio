// Public totals for the UtopAi games: players and revenue. The server shares only these two numbers without a password.
// The server adds revenue up in US dollars; the page shows it in Canadian dollars at the latest daily exchange rate.
const FALLBACK_CAD = 1.44; // CAD per USD, Dec 2026: only used when the rate can't be loaded
const cadRate = async () => {
	try {
		const response = await fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=CAD', { signal: AbortSignal.timeout(4000) });
		const rate = (await response.json()).rates.CAD;
		return rate > 0 ? rate : FALLBACK_CAD;
	} catch { return FALLBACK_CAD; }
};
(async () => {
	const $ = (id) => document.getElementById('stats-' + id);
	try { localStorage.removeItem('utopai_admin'); } catch { /* the old login saved the password here; it is not needed anymore */ }
	try {
		const response = await fetch('https://wkjmqtanrbowngbsfqlw.supabase.co/functions/v1/admin-stats?public=1');
		if (!response.ok) throw new Error('HTTP ' + response.status);
		const { players, revenue_cents: cents } = await response.json();
		if (Number.isFinite(players)) $('players').textContent = players.toLocaleString('en-US');
		if (Number.isFinite(cents)) $('revenue').textContent = (cents / 100 * await cadRate()).toLocaleString('en-CA', { style: 'currency', currency: 'CAD' });
		if (!Number.isFinite(players) || !Number.isFinite(cents)) throw new Error('incomplete');
	} catch {
		$('note').textContent = 'Live numbers are unavailable right now.';
	}
})();

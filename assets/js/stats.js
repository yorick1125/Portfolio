// Public totals for the UtopAi games: players and revenue. The server shares only these two numbers without a password.
// Sales come in US and Canadian dollars; the page shows one total in Canadian dollars at the latest daily exchange rate.
// When a live number can't be read, the last saved one is shown (assets/data/stats.json, saved daily by a GitHub workflow).
const FALLBACK_CAD = 1.44; // CAD per USD, Dec 2026: only used when the rate can't be loaded
const load = async (url, ms) => {
	const response = await fetch(url, { signal: AbortSignal.timeout(ms) });
	if (!response.ok) throw new Error('HTTP ' + response.status);
	return response.json();
};
const cadRate = async () => {
	try {
		const rate = (await load('https://api.frankfurter.dev/v1/latest?base=USD&symbols=CAD', 4000)).rates.CAD;
		return rate > 0 ? rate : FALLBACK_CAD;
	} catch { return FALLBACK_CAD; }
};
const inCad = async ({ cad = 0, usd = 0 }) => (cad + (usd ? usd * await cadRate() : 0)) / 100;
const isMoney = (revenue) => !!revenue && typeof revenue === 'object';
(async () => {
	const $ = (id) => document.getElementById('stats-' + id);
	try { localStorage.removeItem('utopai_admin'); } catch { /* the old login saved the password here; it is not needed anymore */ }
	const show = async ({ players, revenue }) => {
		if (Number.isFinite(players)) $('players').textContent = players.toLocaleString('en-US');
		if (isMoney(revenue)) $('revenue').textContent = (await inCad(revenue)).toLocaleString('en-CA', { style: 'currency', currency: 'CAD' });
	};
	let live = {};
	try { live = await load('https://wkjmqtanrbowngbsfqlw.supabase.co/functions/v1/admin-stats?public=1', 8000); } catch { /* the saved numbers below */ }
	const players = Number.isFinite(live.players), revenue = isMoney(live.revenue);
	if (players && revenue) return show(live);
	try {
		const saved = await load('assets/data/stats.json', 8000);
		await show({ players: players ? live.players : saved.players, revenue: revenue ? live.revenue : saved.revenue });
		$('note').textContent = 'Last saved numbers, ' + new Date(saved.saved).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' }) + '.';
	} catch {
		await show(live);
		$('note').textContent = 'Live numbers are unavailable right now.';
	}
})();

// Public totals for the UtopAi games: players and revenue. The server shares only these two numbers without a password.
// Sales come in US and Canadian dollars; the page shows one total in Canadian dollars at the latest daily exchange rate.
// When a live number can't be read, the last saved one is shown: the server keeps its own, this browser remembers what it saw
// last, and assets/data/stats.json holds a copy (tools/save-numbers.mjs refreshes it).
// Total revenue never shows a dash: with no number at all it stays at the $0.00 CAD written in index.html.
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
		const total = isMoney(revenue) ? await inCad(revenue) : 0;
		$('revenue').textContent = (Number.isFinite(total) ? total : 0).toLocaleString('en-CA', { style: 'currency', currency: 'CAD' }) + ' CAD';
	};
	let live = {};
	try { live = await load('https://wkjmqtanrbowngbsfqlw.supabase.co/functions/v1/admin-stats?public=1', 8000); } catch { /* the saved numbers below */ }
	const players = Number.isFinite(live.players), revenue = isMoney(live.revenue);
	const savedOn = (date) => { $('note').textContent = 'Last saved numbers, ' + new Date(date).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' }) + '.'; };
	if (players && revenue) {
		if (live.saved) savedOn(live.saved);
		else try { localStorage.setItem('utopai_numbers', JSON.stringify({ players: live.players, revenue: live.revenue, saved: new Date().toISOString() })); } catch { /* private window */ }
		return show(live);
	}
	const copies = [];
	try { copies.push(JSON.parse(localStorage.getItem('utopai_numbers'))); } catch { /* nothing remembered */ }
	try { copies.push(await load('assets/data/stats.json', 8000)); } catch { /* no copy on the site */ }
	const saved = copies.filter((copy) => copy && Date.parse(copy.saved)).sort((a, b) => Date.parse(b.saved) - Date.parse(a.saved));
	const last = {
		players: players ? live.players : saved.find((copy) => Number.isFinite(copy.players))?.players,
		revenue: revenue ? live.revenue : saved.find((copy) => isMoney(copy.revenue))?.revenue,
	};
	await show(last);
	if (saved.length) savedOn(saved[0].saved);
	else $('note').textContent = 'Live numbers are unavailable right now.';
})();

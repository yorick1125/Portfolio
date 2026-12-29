// Saves the last good "total customers" and "total revenue" in assets/data/stats.json. Run: node tools/save-numbers.mjs, then push.
// The page shows them when the live ones can't be read. A number that can't be read keeps its last saved value.
import fs from 'node:fs';
fs.mkdirSync('assets/data', { recursive: true });
const FILE = 'assets/data/stats.json', LIVE = process.env.STATS_URL || 'https://wkjmqtanrbowngbsfqlw.supabase.co/functions/v1/admin-stats?public=1';
const WEEK = 7 * 24 * 3600 * 1000;
const saved = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : { players: null, revenue: null, saved: null };
const money = (r) => !!r && typeof r === 'object' && Object.entries(r).every(([c, n]) => /^[a-z]{3}$/.test(c) && Number.isFinite(n));
let live;
try {
	const response = await fetch(LIVE, { signal: AbortSignal.timeout(20000) });
	if (!response.ok) throw new Error('HTTP ' + response.status);
	live = await response.json();
} catch (error) {
	console.log('Live numbers not available, keeping the saved ones:', error.message);
	process.exit(0);
}
const goodPlayers = Number.isInteger(live.players) && live.players >= 0;
const next = { players: goodPlayers ? live.players : saved.players, revenue: money(live.revenue) ? live.revenue : saved.revenue };
const same = JSON.stringify([next.players, next.revenue]) === JSON.stringify([saved.players, saved.revenue]);
const complete = goodPlayers && money(live.revenue);
if (same && (!complete || Date.now() - Date.parse(saved.saved) < WEEK)) {
	console.log('Nothing new.');
} else {
	fs.writeFileSync(FILE, JSON.stringify({ ...next, saved: new Date().toISOString() }, null, '\t') + '\n');
	console.log('Saved', next);
}

// Public totals for the UtopAi games: players and revenue. The server shares only these two numbers without a password.
(async () => {
	const $ = (id) => document.getElementById('stats-' + id);
	try { localStorage.removeItem('utopai_admin'); } catch { /* the old login saved the password here; it is not needed anymore */ }
	try {
		const response = await fetch('https://wkjmqtanrbowngbsfqlw.supabase.co/functions/v1/admin-stats?public=1');
		if (!response.ok) throw new Error('HTTP ' + response.status);
		const { players, revenue_cents: cents } = await response.json();
		if (Number.isFinite(players)) $('players').textContent = players.toLocaleString('en-US');
		if (Number.isFinite(cents)) $('revenue').textContent = (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
		if (!Number.isFinite(players) || !Number.isFinite(cents)) throw new Error('incomplete');
	} catch {
		$('note').textContent = 'Live numbers are unavailable right now.';
	}
})();

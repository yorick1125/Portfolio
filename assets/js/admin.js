// UtopAi admin panel: total players and total revenue.
// The numbers come from the admin-stats server function, which checks the password. No password or number is stored in this site's code.
(() => {
	const STATS_URL = 'https://wkjmqtanrbowngbsfqlw.supabase.co/functions/v1/admin-stats';
	const KEY = 'utopai_admin';
	const $ = (id) => document.getElementById('admin-' + id);
	const store = {
		get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } },
		set(value) { try { localStorage.setItem(KEY, JSON.stringify(value)); } catch { /* works for this visit only */ } },
		clear() { try { localStorage.removeItem(KEY); } catch { /* nothing saved */ } },
	};
	let login = store.get();
	let request = 0;

	const show = (open) => { $('login').hidden = open; $('panel').hidden = !open; };
	const lock = (message = '') => {
		request++;
		login = {};
		store.clear();
		show(false);
		for (const id of ['players', 'revenue']) $(id).textContent = '-';
		$('note').textContent = $('status').textContent = $('password').value = '';
		$('error').textContent = message;
	};

	async function load() {
		const mine = ++request;
		$('status').textContent = 'LOADING';
		try {
			const headers = login.pw ? { 'x-admin-password': encodeURIComponent(login.pw) } : { 'x-admin-token': login.token };
			const response = await fetch(STATS_URL, { headers });
			if (mine !== request) return;
			if (response.status === 401) return lock('Wrong password.');
			if (!response.ok) throw new Error('HTTP ' + response.status);
			const data = await response.json();
			if (mine !== request) return;
			store.set(login);
			try { localStorage.setItem('utopai_me', '1'); } catch { /* optional */ } // the games never count this browser as a player
			$('players').textContent = Number(data.players || 0).toLocaleString('en-US');
			$('revenue').textContent = (Number(data.revenue_cents || 0) / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
			$('note').textContent = data.revenue_error ? 'Warning: ' + data.revenue_error : 'USD';
			$('status').textContent = 'UPDATED ' + new Date().toLocaleTimeString();
			$('error').textContent = $('password').value = '';
			show(true);
		} catch (error) {
			if (mine !== request) return;
			$('status').textContent = 'NOT UPDATED';
			$('error').textContent = 'Could not reach the stats server (' + error.message + ').';
		}
	}

	$('login').addEventListener('submit', (event) => {
		event.preventDefault();
		login = { pw: $('password').value };
		$('error').textContent = '';
		load();
	});
	$('refresh').addEventListener('click', load);
	$('logout').addEventListener('click', () => lock());
	if (login.pw || login.token) load();
})();

document.addEventListener('DOMContentLoaded', () => {
	const projectTabs = [...document.querySelectorAll('.project-tab')];
	const projectGroups = [...document.querySelectorAll('.project-group')];
	const resumeTabs = [...document.querySelectorAll('.resume-tab')];
	const resumePanels = [...document.querySelectorAll('.resume-panel')];
	const resumeFocus = document.querySelector('#resume-focus');

	const selectResumeTab = (tab, moveFocus = false) => {
		const target = tab.dataset.target;
		resumeTabs.forEach((item) => {
			const selected = item === tab;
			item.classList.toggle('active', selected);
			item.setAttribute('aria-selected', String(selected));
			item.tabIndex = selected ? 0 : -1;
		});
		resumePanels.forEach((panel) => {
			panel.hidden = panel.id !== target;
		});
		if (resumeFocus) resumeFocus.textContent = tab.dataset.focus;
		if (moveFocus) tab.focus();
	};

	resumeTabs.forEach((tab, index) => {
		tab.addEventListener('click', () => selectResumeTab(tab));
		tab.addEventListener('keydown', (event) => {
			let nextIndex;
			if (event.key === 'ArrowRight') nextIndex = (index + 1) % resumeTabs.length;
			else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + resumeTabs.length) % resumeTabs.length;
			else if (event.key === 'Home') nextIndex = 0;
			else if (event.key === 'End') nextIndex = resumeTabs.length - 1;
			else return;
			event.preventDefault();
			selectResumeTab(resumeTabs[nextIndex], true);
		});
	});

	projectTabs.forEach((tab) => {
		tab.addEventListener('click', () => {
			const target = tab.dataset.target;
			projectTabs.forEach((item) => {
				const selected = item === tab;
				item.classList.toggle('active', selected);
				item.setAttribute('aria-selected', String(selected));
			});
			projectGroups.forEach((group) => {
				const selected = group.id === target;
				group.classList.toggle('active', selected);
				group.hidden = !selected;
			});
		});
	});
});

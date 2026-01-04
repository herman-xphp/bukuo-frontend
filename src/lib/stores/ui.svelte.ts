
import { browser } from '$app/environment';

function createUI() {
	let _theme = $state(browser ? localStorage.getItem('theme') || 'light' : 'light');

	return {
		get theme() { return _theme; },
		set theme(value: string) {
			_theme = value;
			if (browser) {
				localStorage.setItem('theme', value);
				if (value === 'dark') {
					document.documentElement.classList.add('dark');
				} else {
					document.documentElement.classList.remove('dark');
				}
			}
		}
	};
}

export const uiState = createUI();

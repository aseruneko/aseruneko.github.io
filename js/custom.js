(() => {
	"use strict";

	const header = document.querySelector(".header");
	const menu = document.querySelector(".fs_menu_container");
	const hamburger = document.querySelector(".hamburger_container");
	const icon = hamburger.querySelector(".hamburger_icon");
	const hero = document.querySelector(".slider_prlx");
	const background = document.querySelector(".prlx_parent .prlx");
	let iconTimer;

	function setMenu(open) {
		menu.classList.toggle("active", open);
		clearTimeout(iconTimer);
		iconTimer = setTimeout(() => icon.classList.toggle("active", open), 500);
	}

	hamburger.addEventListener("click", () => setMenu(!menu.classList.contains("active")));

	function updateLayout() {
		const height = window.innerHeight;
		header.style.height = window.scrollY > 100 ? "80px" : "110px";

		// Move the background from -30% to 0% over two viewport heights.
		if (background) {
			const top = background.parentElement.getBoundingClientRect().top;
			const progress = Math.min(1, Math.max(0, (height - top) / (2 * height)));
			background.style.transform = `translate3d(0, ${30 * (progress - 1)}%, 0)`;
		}
		if (hero) {
			const scroll = Math.min(1, Math.max(0, window.scrollY / height));
			hero.style.transform = `translate3d(0, ${15 * scroll}%, 0)`;
		}
	}

	window.addEventListener("resize", () => {
		if (window.innerWidth >= 992 && menu.classList.contains("active")) {
			setMenu(false);
		}
		updateLayout();
	});
	window.addEventListener("scroll", updateLayout, { passive: true });
	window.addEventListener("load", updateLayout);
	updateLayout();
})();

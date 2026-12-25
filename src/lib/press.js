/* The small life of every `.btn`: a light that follows the pointer and a ring on every press. */
export function pressable() {
	const find = (event) => event.target.closest?.(".btn:not(:disabled)");

	function light(event) {
		const button = event.pointerType === "mouse" && find(event);
		if (button) aim(button, event);
	}
	function aim(button, event) {
		const box = button.getBoundingClientRect();
		button.style.setProperty("--mx", `${event.clientX - box.left}px`);
		button.style.setProperty("--my", `${event.clientY - box.top}px`);
	}
	function press(event) {
		const button = find(event);
		if (!button) return;
		aim(button, event);
		if (document.documentElement.classList.contains("calm")) return;
		button.animate(
			[
				{ opacity: 0.9, transform: "none" },
				{ opacity: 0, transform: "scale(1.12, 1.45)" },
			],
			{ duration: 480, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", pseudoElement: "::after" }
		);
	}

	addEventListener("pointermove", light, { passive: true });
	addEventListener("pointerdown", press, { passive: true });
	return () => {
		removeEventListener("pointermove", light);
		removeEventListener("pointerdown", press);
	};
}

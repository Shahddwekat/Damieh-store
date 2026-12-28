// A quick "pop", skipped for people who turned off animations on their device
export function popButton(button: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  button.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(0.96)", offset: 0.25 },
      { transform: "scale(1.05)", offset: 0.6 },
      { transform: "scale(1)" },
    ],
    { duration: 350, easing: "ease-out" },
  );
}

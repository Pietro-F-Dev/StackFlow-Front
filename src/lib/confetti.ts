import confetti from "canvas-confetti";

export function fireConfetti() {
  const defaults = {
    spread: 70,
    ticks: 60,
    gravity: 0.9,
    decay: 0.94,
    startVelocity: 30,
    colors: ["#10b981", "#34d399", "#8b5cf6", "#a78bfa", "#fbbf24"],
  };

  confetti({
    ...defaults,
    particleCount: 60,
    origin: { x: 0.2, y: 0.7 },
    angle: 60,
  });
  confetti({
    ...defaults,
    particleCount: 60,
    origin: { x: 0.8, y: 0.7 },
    angle: 120,
  });
}

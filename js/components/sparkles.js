const COLORS = ['#FF69B4', '#A855F7', '#FFD700', '#C084FC', '#FB7185', '#FCD34D'];

function spawnSparkle(el) {
  const size = Math.random() * 14 + 8; // 8–22px
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  const dur = (Math.random() * 0.6 + 0.7).toFixed(2); // 0.7–1.3s

  const x = Math.random() * (el.offsetWidth + 20) - 10;
  const y = Math.random() * (el.offsetHeight + 20) - 10;

  const dot = document.createElement('span');
  dot.className = 'sparkle-dot';
  dot.textContent = '✦';
  dot.style.left = `${x}px`;
  dot.style.top = `${y}px`;
  dot.style.fontSize = `${size}px`;
  dot.style.color = color;
  dot.style.animationDuration = `${dur}s`;

  el.appendChild(dot);
  dot.addEventListener('animationend', () => dot.remove(), { once: true });
}

export function initSparkles() {
  document.querySelectorAll('.sparkles-text').forEach(el => {
    setInterval(() => {
      if (el.closest('.screen')?.classList.contains('active')) {
        spawnSparkle(el);
      }
    }, 450);
  });
}

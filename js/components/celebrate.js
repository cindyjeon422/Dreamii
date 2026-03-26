export function celebrate() {
  const container = document.createElement('div');
  container.className = 'celebration';
  document.body.appendChild(container);

  const emojis = ['✨', '🌙', '☁️', '⭐', '🎉', '💫', '🌟'];
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    p.style.left = Math.random() * 100 + '%';
    p.style.top = 50 + Math.random() * 40 + '%';
    p.style.animationDelay = Math.random() * 0.5 + 's';
    p.style.fontSize = 16 + Math.random() * 16 + 'px';
    container.appendChild(p);
  }

  setTimeout(() => container.remove(), 2500);
}

 // Dark mode button, works on every page
var btn = document.createElement("button");
btn.type = "button";
btn.className = "theme-btn";

function applyTheme(dark) {
  document.body.classList.toggle("dark", dark);
  btn.textContent = dark ? "Light mode" : "Dark mode";
}

var saved = false;
try { saved = localStorage.getItem("theme") === "dark"; } catch (e) {}
applyTheme(saved);

btn.onclick = function () {
  var dark = !document.body.classList.contains("dark");
  applyTheme(dark);
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
};

document.body.appendChild(btn);
(function () {
  // ---------- styles ----------
  const style = document.createElement('style');
  style.textContent = `
    #termBtn {
      position: fixed; bottom: 20px; left: 20px; z-index: 10000;
      width: 52px; height: 52px; border-radius: 50%; border: none;
      background: #0f1726; color: #4ade80; font: 700 18px monospace;
      cursor: pointer; box-shadow: 0 3px 10px rgba(0,0,0,.4);
      transition: transform .2s;
    }
    #termBtn:hover { transform: translateY(-3px); }
    #terminal {
      position: fixed; bottom: 85px; left: 20px; z-index: 10000;
      width: min(520px, calc(100vw - 40px)); height: 340px;
      background: #0b1020; color: #4ade80; font: 14px/1.5 monospace;
      border: 1px solid #33415f; border-radius: 10px; display: none;
      flex-direction: column; box-shadow: 0 8px 30px rgba(0,0,0,.5);
    }
    #terminal.open { display: flex; }
    .term-bar {
      display: flex; justify-content: space-between; align-items: center;
      padding: 8px 12px; background: #1a2540; color: #e8ecf3;
      border-radius: 10px 10px 0 0; font-size: 13px;
    }
    .term-bar button { background: none; border: none; color: #e8ecf3; cursor: pointer; font-size: 16px; }
    #termOut { flex: 1; overflow-y: auto; padding: 10px 12px; white-space: pre-wrap; }
    #termOut .err { color: #f87171; }
    #termOut .cmd { color: #e8ecf3; }
    .term-line { display: flex; gap: 8px; padding: 8px 12px; border-top: 1px solid #33415f; }
    #termIn { flex: 1; background: none; border: none; outline: none; color: #4ade80; font: inherit; }
  `;
  document.head.appendChild(style);

  // ---------- elements ----------
  const btn = document.createElement('button');
  btn.id = 'termBtn';
  btn.textContent = '>_';
  btn.title = 'Open terminal (or press the ` key)';

  const term = document.createElement('div');
  term.id = 'terminal';
  term.innerHTML = `
    <div class="term-bar"><span>department@cs:~</span><button id="termClose">✕</button></div>
    <div id="termOut"></div>
    <div class="term-line"><span>$</span><input id="termIn" autocomplete="off" spellcheck="false"></div>`;

  document.body.appendChild(btn);
  document.body.appendChild(term);

  const out = term.querySelector('#termOut');
  const input = term.querySelector('#termIn');

  // ---------- helpers ----------
  const pages = {
    home: 'index.html', about: 'about.html', faculty: 'faculty.html',
    programs: 'programs.html', contact: 'contact.html'
  };

  function print(text, cls) {
    const line = document.createElement('div');
    if (cls) line.className = cls;
    line.textContent = text;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  }

  function toggleTerminal(show) {
    const open = show !== undefined ? show : !term.classList.contains('open');
    term.classList.toggle('open', open);
    if (open) {
      input.focus();
      if (!out.children.length) {
        print('Welcome to the Department Terminal.');
        print('Type "help" to see available commands.\n');
      }
    }
  }

  // ---------- matrix effect ----------
  function matrix() {
    const c = document.createElement('canvas');
    c.style.cssText = 'position:fixed;inset:0;z-index:9999;pointer-events:none;background:rgba(0,0,0,.85)';
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    const cols = Math.floor(c.width / 16);
    const drops = Array(cols).fill(1);
    const chars = '01アイウエオカキクケコ<>{}/;'.split('');
    const timer = setInterval(() => {
      ctx.fillStyle = 'rgba(0,0,0,.08)';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#4ade80';
      ctx.font = '16px monospace';
      drops.forEach((y, i) => {
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * 16, y * 16);
        drops[i] = y * 16 > c.height && Math.random() > 0.975 ? 0 : y + 1;
      });
    }, 40);
    setTimeout(() => { clearInterval(timer); c.remove(); }, 6000);
  }

  // ---------- commands ----------
  const commands = {
    help() {
      print(
`Available commands:
  about        about the department
  programs     list our programs
  faculty      go to faculty page
  contact      go to contact page
  goto faculty (or home, about, programs, contact)
  theme dark   switch to dark mode
  theme light  switch to light mode
  matrix       enter the matrix
  whoami       who are you?
  date         current date and time
  clear        clear the screen
  exit         close the terminal`);
    },
    about() { print('A department focused on innovation, research and building great engineers.'); },
    programs() { print('Programs:\n  - Computer Science (CS)\n  - Software Engineering (SE)'); },
    faculty() { print('Opening faculty page...'); window.location.href = pages.faculty; },
    contact() { print('Opening contact page...'); window.location.href = pages.contact; },
    goto(arg) {
      if (pages[arg]) { print('Navigating to ' + arg + '...'); window.location.href = pages[arg]; }
      else print('Unknown page. Try: home, about, faculty, programs, contact', 'err');
    },
    theme(arg) {
      if (arg === 'dark') { document.body.classList.add('dark'); print('Dark mode on.'); }
      else if (arg === 'light') { document.body.classList.remove('dark'); print('Light mode on.'); }
      else print('Usage: theme dark | theme light', 'err');
    },
    matrix() { print('Wake up...'); matrix(); },
    whoami() { print('A curious visitor looking for admission in the Department of Computer Science.'); },
    date() { print(new Date().toString()); },
    clear() { out.innerHTML = ''; },
    exit() { toggleTerminal(false); }
  };

  const history = [];
  let hIndex = 0;

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const raw = input.value.trim();
      input.value = '';
      if (!raw) return;
      history.push(raw);
      hIndex = history.length;
      print('$ ' + raw, 'cmd');
      const [name, arg] = raw.toLowerCase().replace(/[<>]/g, '').split(/\s+/);
      if (commands[name]) commands[name](arg);
      else print('Command not found: ' + name + '. Type "help".', 'err');
    } else if (e.key === 'ArrowUp' && hIndex > 0) {
      input.value = history[--hIndex];
      e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      hIndex = Math.min(hIndex + 1, history.length);
      input.value = history[hIndex] || '';
      e.preventDefault();
    } else if (e.key === 'Escape') {
      toggleTerminal(false);
    }
  });

  btn.addEventListener('click', () => toggleTerminal());
  term.querySelector('#termClose').addEventListener('click', () => toggleTerminal(false));

  // press ` anywhere (outside inputs) to toggle
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement.tagName;
    if (e.key === '`' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault();
      toggleTerminal();
    }
  });
})();
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.style.cssText =
    'position:fixed;top:0;left:0;width:100%;height:100%;z-index:-1;pointer-events:none;';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  let w, h, particles = [];
  const mouse = { x: null, y: null };
  const LINK_DIST = 130;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(80, Math.floor((w * h) / 18000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      r: Math.random() * 1.5 + 1
    }));
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('mouseleave', () => { mouse.x = mouse.y = null; });
  resize();

  function animate() {
    ctx.clearRect(0, 0, w, h);
    const dark = document.body.classList.contains('dark');
    const rgb = dark ? '96,140,220' : '26,42,90';

    particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb},0.7)`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < LINK_DIST) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(${rgb},${0.35 * (1 - d / LINK_DIST)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      if (mouse.x !== null) {
        const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (d < 160) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${rgb},${0.5 * (1 - d / 160)})`;
          ctx.stroke();
        }
      }
    });

    requestAnimationFrame(animate);
   (function () {
  const secret = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown'];
  let pos = 0;

  document.addEventListener('keydown', (e) => {
    pos = e.key === secret[pos] ? pos + 1 : (e.key === secret[0] ? 1 : 0);
    if (pos === secret.length) { pos = 0; confetti(); }
  });

  function confetti() {
    for (let i = 0; i < 60; i++) {
      const c = document.createElement('div');
      c.textContent = ['🎉', '✨', '💻', '🎓'][i % 4];
      c.style.cssText = `position:fixed;top:-30px;left:${Math.random() * 100}vw;
        font-size:${16 + Math.random() * 20}px;z-index:10000;pointer-events:none;
        transition:transform ${2 + Math.random() * 2}s linear,opacity 3.5s;`;
      document.body.appendChild(c);
      setTimeout(() => {
        c.style.transform = `translateY(110vh) rotate(${Math.random() * 720}deg)`;
        c.style.opacity = 0;
      }, 50);
      setTimeout(() => c.remove(), 4500);
    }
  }
})();
  }
  animate();
})();
(function () {
  const typer = document.querySelector('.typing');
  if (!typer) return;

  // blinking cursor
  const style = document.createElement('style');
  style.textContent = `
    .typing::after { content: '|'; margin-left: 2px; animation: blink 1s steps(1) infinite; }
    @keyframes blink { 50% { opacity: 0; } }
  `;
  document.head.appendChild(style);

  const words = (typer.dataset.words || '').split('|').filter(Boolean);
  if (!words.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typer.textContent = words[0];
    return;
  }

  let w = 0, c = 0, deleting = false;

  (function tick() {
    const word = words[w];
    c += deleting ? -1 : 1;
    typer.textContent = word.slice(0, c);

    let delay = deleting ? 45 : 90;
    if (!deleting && c === word.length) { deleting = true; delay = 1400; }
    else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 400; }
    setTimeout(tick, delay);
  })();
})();

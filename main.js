/* Aash Shah portfolio · plain JS, Three.js (r149 UMD) for the hero board */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const css = n => getComputedStyle(root).getPropertyValue(n).trim();
const safe = (name, fn) => { try { fn(); } catch (e) { console.warn(name, e); } };
const themeListeners = [];

/* ================= DATA (edit here) ================= */
const START_FULLTIME = new Date(2023, 5, 1); // June 2023, IIT Bombay

// "Name|keyword,keyword": keywords link a pin to the projects and roles that mention them.
const SKILLS = {
  left: [
    ['Languages', ['C', 'C++', 'Python', 'Shell']],
    ['RTOS and OS', ['FreeRTOS|freertos', 'ThreadX|threadx', 'Linux kernel|linux', 'ROS2|ros2']],
    ['Microcontrollers', ['STM32 F4/F7/U5/G0|stm32', 'nRF52832|nrf52', 'ESP32|esp32,esp8266,esp-now', 'MSP430', 'ATmega328P|atmega', 'LPC2148', 'Raspberry Pi|raspberry pi', 'Cortex-M / A|stm32,nrf52']],
    ['Peripherals', ['DMA', 'ADC|adc', 'PWM|pwm', 'Timers|timer', 'NVIC']]
  ],
  right: [
    ['Interfaces', ['I2C|i2c', 'I2S', 'SPI|spi', 'UART|uart', 'USB|usb', 'CAN', 'BLE|ble,bluetooth,nimble', 'ESP-NOW|esp-now']],
    ['Debug', ['JTAG / SWD|st-link,openocd', 'GDB|gdb', 'OpenOCD|openocd', 'Logic analyser', 'Bootloaders|dfu', 'Board bring-up']],
    ['Quality', ['Git', 'MISRA|misra', 'Static analysis|static analysis', 'Unit tests|unit test', 'CI/CD|ci/cd']],
    ['Hardware', ['Schematics', 'KiCad PCB']]
  ]
};

// Featured first. `cat` drives the filters, `kind` is the small label on the card.
const PROJECTS = [
  { ref: 'U1', name: 'Insulin Pump Firmware', kind: 'Low power · RTOS · IISc', cat: ['lowpower', 'rtos', 'wireless'], tags: ['STM32', 'ThreadX', 'QSPI', 'BLE', 'USB DFU', 'MISRA', 'Cppcheck', 'CI/CD', 'ISO 13485'], wave: 'battery', featured: true,
    text: 'Firmware for a battery-powered insulin pump, built under ISO 13485 practices. Cut active current from 230mA to 75mA using sleep modes and fixed a major SPI bug between two MCUs.',
    more: 'Calibrated the force sensor on the compact-sized (CS) variant, wrote 16+ device drivers (SPI, UART, I2C, USB, QSPI, FlashFRAM, haptics, keypad, force sensor, etc.), set up a Cppcheck-based MISRA pipeline in GitHub Actions, integrated CTest/Unity, and automated force/motor/encoder test rigs in MATLAB. Contributed to design and V&V documentation.',
    url: '', note: 'Proprietary firmware, no public code' },
  { ref: 'U2', name: 'Scalp Cooling System', kind: 'Control · RTOS', cat: ['rtos', 'control'], tags: ['STM32', 'FreeRTOS', 'PID', 'ADC', 'UART'], wave: 'cool', featured: true, img: 'img/cooling-cap.png',
    text: 'A dual-patient scalp cooling system that reduces hairfall from alopecia by controlling coolant flow and pressure. Implemented the PID control loop that holds scalp temperature in the 13\u201315\u00b0C range, and fixed alarm-system bugs and race conditions.',
    url: 'https://github.com/Kushal-Chandar/ScalpCoolingDevice' },
  { ref: 'U3', name: 'ART Communication Protocol', kind: 'Protocols', cat: ['protocol'], tags: ['UART', 'Single wire', 'Signalling'], wave: 'code', featured: true,
    text: 'A custom protocol that lets microcontrollers send and receive data over a single wire.',
    url: '', note: 'Link coming soon' },
  { ref: 'U4', name: 'Open Source AirDrop', kind: 'Wireless', cat: ['wireless', 'protocol'], tags: ['ESP32', 'ESP-NOW', 'File transfer'], wave: 'burst', featured: true,
    text: 'Peer-to-peer file transfer between ESP32 boards over ESP-NOW, with no internet or access point in between.',
    url: '', note: 'Link coming soon' },
  { ref: 'U5', name: 'Modular Recording System', kind: 'Low power · Linux', cat: ['lowpower', 'wireless'], tags: ['STM32', 'Deep sleep', 'Linux kernel', 'RTSP', 'DICOM'], wave: 'rise', img: 'img/camera.png',
    text: 'A low power recorder with deep sleep and live battery monitoring, streaming wireless video over RTSP. Set up a DICOM server, got the camera onto the network, and tuned Wi-Fi settings to keep the feed smooth without dropped packets.',
    url: 'https://github.com/Aash205/OTLight' },
  { ref: 'U6', name: 'Wireless Surveillance Rover', kind: 'Robotics', cat: ['wireless', 'control'], tags: ['ATmega328P', 'Raspberry Pi', 'DTMF', 'ROS2'], wave: 'dtmf', img: 'img/rover.png',
    text: 'A final-year project: a rover driven from a mobile phone over DTMF tones. Integrated the Raspberry Pi side for live camera streaming, plus GPS and an ultrasonic obstacle-detection algorithm.',
    url: 'https://github.com/Aash205/LY_Project' },
  { ref: 'U7', name: 'Smart Spray Scheduler', kind: 'Wireless', cat: ['wireless'], tags: ['nRF52832', 'Bluetooth', 'Zephyr RTOS', 'RTC', 'SPI'], wave: 'spray', img: 'img/spray.png',
    text: 'A scheduled spray system with remote configuration over Bluetooth. Built the BLE stack on Zephyr RTOS and firmware, integrated an RTC and external memory for scheduling, and supported both app-connected and standalone manual operation.',
    url: 'https://github.com/Kushal-Chandar/VeraShield-App' },
  { ref: 'U8', name: 'Keto Breath Analyzer', kind: 'Sensing', cat: ['sensing'], tags: ['ATmega328P', 'TGS1820', 'Sensirion CO2 sensor', 'Flow sensor', 'I2C', 'OLED'], wave: 'flow', img: 'img/keto.png',
    text: 'A portable breath analyser with an acetone sensor (TGS), plus Sensirion CO2 and flow sensors. Wrote the calibration curves mapping sensor readings to concentration, and the firmware driving live OLED readings.',
    url: 'https://github.com/Kushal-Chandar/Ketone-Breath-Analyzer-POC' },
  { ref: 'U9', name: 'Automated Smart Trolley', kind: 'IoT', cat: ['sensing', 'wireless'], tags: ['ATmega328P', 'RFID', 'LCD'], wave: 'code2', img: 'img/smart-trolley.png',
    text: 'An RFID shopping cart that identifies products as they go in and builds the bill in real time.',
    url: 'https://github.com/Aash205/Automated_Smart_Trolley' },
  { ref: 'U10', name: 'Uroflowmetry and Urodynamics', kind: 'Research · Sensing', cat: ['sensing'], tags: ['Ultrasound', 'Piezo array', 'Shear wave elastography', 'Signal Acquisition'], img: 'img/uroflowmetry.png',
    text: 'A research project to make urodynamic measurement non-invasive \u2014 replacing catheter-based testing with ultrasound and shear wave elastography. First step was building a piezo-based ultrasound transducer array.',
    url: '' }
];
const FILTERS = [['all', 'All'], ['lowpower', 'Low power'], ['rtos', 'RTOS'], ['wireless', 'Wireless'], ['protocol', 'Protocols'], ['control', 'Control'], ['sensing', 'Sensing']];

// Freelance builds with students. Add a photo for each.
const FREELANCE = [
  { name: 'AquaCheck', tags: ['pH', 'TDS', 'Turbidity', 'Colour', 'Temperature', 'Local web server'],
    text: 'A multi-sensor water quality monitor that measures pH, colour, TDS, turbidity and temperature, then classifies the sample into a quality category. A local web server logs the data and shows live readings.' },
  { name: 'FlexTrack', tags: ['ESP', 'BNO085 IMU', 'ESP-NOW', 'Web app'],
    text: 'A wearable knee angle tracker for physiotherapy patients. Two ESP nodes with BNO085 IMUs communicate over ESP-NOW, and a web app tracks the joint angle and counts repetitions.' },
  { name: 'Smart Walker for the Elderly', tags: ['Fall detection', 'Heart rate', 'SpO2', 'CO2'],
    text: 'An assistive walker that detects falls and monitors vital signs, including heart rate, SpO2 and CO2.' },
  { name: 'VibeGuard', tags: ['Outdoor safety', 'Hiking'],
    text: 'A deterrent stick designed to ward off reptiles and other animals, especially during hiking.' }
];

const ROLES = [
  { sig: 'IISc', title: 'Associate Firmware Engineer', org: 'IISc, Bengaluru', small: 'FSID', from: [2026, 1], to: null, c: '--c1',
    pts: ['Device drivers for an STM32 insulin pump: QSPI, force sensing, capacitive touch display and haptics', 'Battery life up 47%, from 15 to 22 hours, by cutting idle current with STOP and STANDBY modes', 'Optimised the BLE stack, MCU-to-MCU SPI and USB (DFU and CDC ACM)', 'Set up ThreadX, MISRA checks, static analysis, unit tests and CI/CD to meet IEC 62304', 'Endurance tested the full system and debugged with OpenOCD, ST-Link and GDB'] },
  { sig: 'IIT Bombay', title: 'Project Research Associate', before: 'Operations Officer, Embedded', org: 'IIT Bombay, Mumbai', small: 'BETIC Lab', from: [2023, 6], to: [2025, 12], c: '--c2',
    pts: ['Joined as Operations Officer (Embedded), then moved up to Project Research Associate', 'Took embedded products from concept design to working prototype on STM32, nRF52, Arduino, BLE and FreeRTOS', 'Worked with mechanical, industrial design and software teams to deliver on schedule', 'Presented our devices to buyers and distributors at the MEDIC and MEDICALL expos'] },
  { sig: 'One Accord', title: 'Embedded Intern', org: 'One Accord', from: [2023, 1], to: [2023, 4], c: '--c3',
    pts: ['Designed a digital pregnancy test reader using an STM32, a photosensor and an OLED display'] },
  { sig: 'Embedos', title: 'Embedded Intern', org: 'Embedos Engineering LLP', from: [2022, 6], to: [2022, 7], c: '--c4',
    pts: ['Worked on the NimBLE Bluetooth stack on ESP8266 and adapted third-party libraries to it'] },
  { sig: 'Emertex', title: 'Embedded Intern', org: 'Emertex', from: [2021, 9], to: [2021, 11], c: '--c4',
    pts: ['Built a washing machine controller on a PIC16F877A in embedded C, with a character LCD, keys and timers'] }
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const yearsSince = d => (Date.now() - d.getTime()) / (365.25 * 864e5);

/* ================= THEME + NAV ================= */
safe('theme', () => {
  const btn = $('#themeBtn'), lbl = $('#themeLbl');
  const sync = () => { lbl.textContent = root.dataset.theme === 'dark' ? 'Light' : 'Dark'; btn.setAttribute('aria-label', 'Switch to ' + lbl.textContent.toLowerCase() + ' mode'); };
  sync();
  btn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('as-theme', root.dataset.theme); } catch (e) {}
    sync();
  });
  new MutationObserver(() => { sync(); themeListeners.forEach(f => { try { f(); } catch (e) { console.warn('theme', e); } }); }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] });
});

safe('palette', () => {
  const btn = $('#palBtn'), menu = $('#palMenu'), meta = $('meta[name=theme-color]');
  const sync = () => { $$('button[data-p]', menu).forEach(b => b.setAttribute('aria-pressed', b.dataset.p === root.dataset.palette)); if (meta) meta.content = css('--mask'); };
  const open = o => { menu.hidden = !o; btn.setAttribute('aria-expanded', o); if (o) (menu.querySelector('[aria-pressed=true]') || menu.querySelector('button[data-p]')).focus(); };
  btn.addEventListener('click', e => { e.stopPropagation(); open(menu.hidden); });
  menu.addEventListener('click', e => {
    const b = e.target.closest('button[data-p]'); if (!b) return;
    root.dataset.palette = b.dataset.p;
    try { localStorage.setItem('as-palette', b.dataset.p); } catch (err) {}
    open(false); btn.focus();
  });
  document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('.pal')) open(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); } });
  sync(); themeListeners.push(sync);
});

safe('nav', () => {
  const menu = $('#menuBtn'), links = $('.links');
  menu.addEventListener('click', () => { const o = links.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });
  $$('a', links).forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }));
  const map = new Map($$('a', links).map(a => [a.getAttribute('href').slice(1), a]));
  const navIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { map.forEach(a => a.classList.remove('act')); map.get(e.target.id)?.classList.add('act'); }
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => navIO.observe(s));
  $('#yr').textContent = new Date().getFullYear();
});

/* ================= BACKGROUND: PCB traces + schematic symbols ================= */
safe('bg', () => {
  const cv = $('#bg'), ctx = cv.getContext('2d');
  let W, H, dpr, traces = [], layer, pulses = [], raf = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

  function build() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    layer = document.createElement('canvas'); layer.width = cv.width; layer.height = cv.height;
    const g = layer.getContext('2d'); g.scale(dpr, dpr);
    const tr = css('--trace'), sym = css('--sym');
    traces = [];
    const n = Math.round(W * H / 26000);
    const step = 24;
    for (let i = 0; i < n; i++) {
      let x = Math.round(rnd(0, W) / step) * step, y = Math.round(rnd(0, H) / step) * step;
      let d = Math.floor(rnd(0, 4)) * 2; // start orthogonal
      const pts = [[x, y]];
      const segs = 2 + Math.floor(rnd(0, 4));
      for (let s = 0; s < segs; s++) {
        const len = Math.round(rnd(2, 8)) * step;
        const [dx, dy] = dirs[d];
        x += dx * len; y += dy * len; pts.push([x, y]);
        d = (d + (Math.random() < .5 ? 1 : 7)) % 8;
      }
      traces.push(pts);
    }
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = tr; g.lineWidth = 2;
    traces.forEach(p => {
      g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      [p[0], p[p.length - 1]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.stroke(); });
    });
    // schematic symbols
    g.strokeStyle = sym; g.lineWidth = 2;
    const kinds = [resistor, capacitor, ground, diode, inductor, opamp, battery, led];
    const m = Math.round(W * H / 70000);
    for (let i = 0; i < m; i++) {
      g.save(); g.translate(rnd(20, W - 20), rnd(20, H - 20)); g.rotate(Math.floor(rnd(0, 4)) * Math.PI / 2);
      g.beginPath(); kinds[i % kinds.length](g); g.stroke(); g.restore();
    }
  }
  function resistor(g) { g.moveTo(-36, 0); g.lineTo(-18, 0); for (let i = 0; i < 6; i++) g.lineTo(-15 + i * 6, i % 2 ? 7 : -7); g.lineTo(18, 0); g.lineTo(36, 0); }
  function capacitor(g) { g.moveTo(-30, 0); g.lineTo(-5, 0); g.moveTo(-5, -14); g.lineTo(-5, 14); g.moveTo(5, -14); g.lineTo(5, 14); g.moveTo(5, 0); g.lineTo(30, 0); }
  function ground(g) { g.moveTo(0, -24); g.lineTo(0, 0); g.moveTo(-16, 0); g.lineTo(16, 0); g.moveTo(-10, 6); g.lineTo(10, 6); g.moveTo(-4, 12); g.lineTo(4, 12); }
  function diode(g) { g.moveTo(-30, 0); g.lineTo(30, 0); g.moveTo(-8, -11); g.lineTo(-8, 11); g.lineTo(10, 0); g.closePath(); g.moveTo(10, -11); g.lineTo(10, 11); }
  function inductor(g) { g.moveTo(-34, 0); g.lineTo(-24, 0); for (let i = 0; i < 4; i++) { g.arc(-18 + i * 12, 0, 6, Math.PI, 0); } g.moveTo(24, 0); g.lineTo(34, 0); }
  function opamp(g) { g.moveTo(-18, -22); g.lineTo(-18, 22); g.lineTo(22, 0); g.closePath(); g.moveTo(-30, -10); g.lineTo(-18, -10); g.moveTo(-30, 10); g.lineTo(-18, 10); g.moveTo(22, 0); g.lineTo(34, 0); g.moveTo(-14, -10); g.lineTo(-8, -10); g.moveTo(-14, 10); g.lineTo(-8, 10); g.moveTo(-11, 7); g.lineTo(-11, 13); }
  function battery(g) { g.moveTo(-30, 0); g.lineTo(-6, 0); g.moveTo(-6, -14); g.lineTo(-6, 14); g.moveTo(2, -7); g.lineTo(2, 7); g.moveTo(10, -14); g.lineTo(10, 14); g.moveTo(18, -7); g.lineTo(18, 7); g.moveTo(18, 0); g.lineTo(34, 0); }
  function led(g) { diode(g); g.moveTo(2, -16); g.lineTo(12, -26); g.moveTo(10, -14); g.lineTo(20, -24); }

  function spawn() {
    const p = traces[Math.floor(Math.random() * traces.length)]; if (!p) return;
    let len = 0; const L = [0];
    for (let i = 1; i < p.length; i++) { len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); L.push(len); }
    pulses.push({ p, L, len, s: 0, v: rnd(60, 140) });
  }
  const at = (q, s) => { let i = 1; while (i < q.L.length - 1 && q.L[i] < s) i++; const a = q.p[i - 1], b = q.p[i], t = (s - q.L[i - 1]) / ((q.L[i] - q.L[i - 1]) || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };

  let last = performance.now(), visible = true;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(layer, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const col = css('--pulse');
    while (pulses.length < Math.min(22, traces.length)) spawn();
    pulses = pulses.filter(q => (q.s += q.v * dt) < q.len);
    ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 12;
    pulses.forEach(q => { for (let k = 0; k < 5; k++) { const [x, y] = at(q, Math.max(0, q.s - k * 6)); ctx.globalAlpha = .55 * (1 - k / 5); ctx.beginPath(); ctx.arc(x, y, 2.6 - k * .3, 0, 7); ctx.fill(); } });
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    if (visible) raf = requestAnimationFrame(frame);
  }
  function draw() { cancelAnimationFrame(raf); build(); if (reduce) { ctx.drawImage(layer, 0, 0); } else { pulses = []; last = performance.now(); raf = requestAnimationFrame(frame); } }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(innerWidth - W) > 40 || Math.abs(innerHeight - H) > 160) draw(); }, 200); });
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf); });
  themeListeners.push(draw);
  draw();
});

/* ================= HERO: 3D PCB ================= */
function initBoard() {
  const host = $('#board3d');
  if (!window.THREE || host.dataset.on) return;
  host.dataset.on = 1;
  const T = window.THREE;
  const mobile = innerWidth < 760;
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: !mobile, alpha: true, powerPreference: 'low-power' }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
  if ('outputEncoding' in renderer) renderer.outputEncoding = T.sRGBEncoding;
  host.appendChild(renderer.domElement);
  host.classList.add('ready');

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(32, 1, .1, 100);
  cam.position.set(0, 10.5, 12.5); cam.lookAt(0, -.4, 0);
  scene.add(new T.HemisphereLight(0xffffff, 0x223322, .9));
  const key = new T.DirectionalLight(0xffffff, 1.1); key.position.set(4, 10, 6); scene.add(key);
  const rim = new T.DirectionalLight(0xffc89a, .5); rim.position.set(-6, 4, -6); scene.add(rim);

  const G = new T.Group(); scene.add(G);
  const BW = 10, BD = 7, TOP = .08;

  // board top silkscreen texture
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; if ('encoding' in t) t.encoding = T.sRGBEncoding; return t; };
  const sx = x => (x / BW + .5) * 1024, sz = z => (z / BD + .5) * 716;
  const drawSilk = (g, w, h) => {
    g.fillStyle = css('--mask') || '#0b6e4f'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.fillStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3;
    g.font = '700 26px "JetBrains Mono",monospace'; g.fillText('AASH SHAH · EMBEDDED', 40, h - 34);
    g.font = '500 18px "JetBrains Mono",monospace'; g.fillText('REV C  2026', w - 190, h - 34);
    g.strokeRect(sx(-1.45), sz(-1.45), sx(1.45) - sx(-1.45), sz(1.45) - sz(-1.45));
    g.fillText('U1', sx(-1.5), sz(-1.6));
    [['J1', 4.15, -2.95], ['Y1', -3.9, 2.05], ['C1', -3.95, -2.15], ['D1', 3.2, 2.25], ['D2', 3.85, 2.25], ['ANT', 2.9, -3.2], ['P1', -4.5, -.75]].forEach(([t, x, z]) => g.fillText(t, sx(x), sz(z)));
    g.beginPath(); g.arc(sx(-1.25), sz(-1.25), 6, 0, 7); g.fill();
  };
  const silk = tex(1024, 716, drawSilk);

  const mat = (c, m = .1, r = .6, e) => new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r, emissive: e || 0 });
  const green = mat(0x0b6e4f, .05, .55), edge = mat(0x083d2c, .1, .7);
  const board = new T.Mesh(new T.BoxGeometry(BW, .16, BD), [edge, edge, new T.MeshStandardMaterial({ map: silk, roughness: .55, metalness: .05 }), edge, edge, edge]);
  G.add(board);

  const copper = mat(0xc8742b, .85, .32), silver = mat(0xd9dcdc, .95, .25), gold = mat(0xe0b04a, .95, .28), black = mat(0x151918, .2, .55);
  const box = (w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); G.add(o); return o; };
  const cyl = (r, h, m, x, y, z, seg = 20) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); G.add(o); return o; };

  // MCU
  const chipTop = tex(256, 256, (g) => {
    g.fillStyle = '#171b1a'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#c9d1cd'; g.font = '700 34px "JetBrains Mono",monospace'; g.textAlign = 'center';
    g.fillText('AS-MCU', 128, 116); g.font = '500 20px "JetBrains Mono",monospace'; g.fillStyle = '#8b9792';
    g.fillText('CORTEX-M4', 128, 148); g.fillText('2326 · IN', 128, 176);
    g.beginPath(); g.arc(40, 40, 12, 0, 7); g.fillStyle = '#0c0e0d'; g.fill();
  });
  const chip = new T.Mesh(new T.BoxGeometry(2.2, .26, 2.2), [black, black, new T.MeshStandardMaterial({ map: chipTop, roughness: .5 }), black, black, black]);
  chip.position.y = TOP + .15; G.add(chip);

  // pins + fan-out traces
  const traces = [];
  const N = 12, pitch = .16;
  const seg = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); const o = box(L + .07, .02, .07, copper, (a[0] + b[0]) / 2, TOP + .01, (a[1] + b[1]) / 2); o.rotation.y = -Math.atan2(dz, dx); };
  const via = (x, z) => { const o = new T.Mesh(new T.TorusGeometry(.07, .03, 6, 16), gold); o.rotation.x = Math.PI / 2; o.position.set(x, TOP + .02, z); G.add(o); };
  for (let side = 0; side < 4; side++) {
    const rot = ([u, v]) => side === 0 ? [u, v] : side === 1 ? [-v, u] : side === 2 ? [-u, -v] : [v, -u];
    const maxOut = side % 2 ? 3.05 : 4.15;
    for (let i = 0; i < N; i++) {
      const v = (i - (N - 1) / 2) * pitch;
      const pin = rot([1.18, v]);
      const p = box(.32, .05, .07, silver, pin[0], TOP + .04, pin[1]);
      if (side % 2) p.rotation.y = Math.PI / 2;
      if ((i * 7 + side * 3) % 5 === 0) continue; // unrouted pins
      const k = 1.25, out = 1.55, end = maxOut - ((i * 13 + side * 5) % 4) * .3;
      const pts = [[1.34, v], [out, v], [out + k * Math.abs(v), v * (1 + k)], [Math.max(end, out + k * Math.abs(v) + .2), v * (1 + k)]].map(rot);
      for (let s = 1; s < pts.length; s++) seg(pts[s - 1], pts[s]);
      via(...pts[pts.length - 1]);
      traces.push(pts);
    }
  }

  // header J1
  for (let i = 0; i < 18; i++) { const z = -2.55 + i * .3; box(.26, .22, .26, black, 4.6, TOP + .11, z); box(.07, .55, .07, gold, 4.6, TOP + .4, z); }
  // USB connector
  box(.9, .32, .8, silver, -4.62, TOP + .16, 0);
  box(.5, .16, .6, black, -4.95, TOP + .18, 0);
  // crystal
  const xt = box(.75, .2, .32, silver, -3.6, TOP + .1, 2.4); xt.scale.set(1, 1, 1);
  // electrolytic cap
  cyl(.42, .9, mat(0x1d2c5a, .3, .45), -3.6, TOP + .45, -2.55, 28);
  cyl(.42, .02, silver, -3.6, TOP + .91, -2.55, 28);
  // SMD passives
  [[2.6, 2.75], [2.0, 2.75], [-2.3, 2.75], [-2.9, -2.75], [2.4, -2.75], [-2.3, -2.75]].forEach(([x, z], i) => {
    const body = box(.36, .12, .18, i % 2 ? mat(0x6b5a3a, .1, .6) : black, x, TOP + .06, z);
    box(.07, .13, .19, silver, x - .18, TOP + .065, z); box(.07, .13, .19, silver, x + .18, TOP + .065, z);
    body.rotation.y = 0;
  });
  // PCB antenna meander
  const ant = [[2.8, -2.7], [2.8, -3.2], [3.1, -3.2], [3.1, -2.7], [3.4, -2.7], [3.4, -3.2], [3.7, -3.2], [3.7, -2.7], [4.0, -2.7], [4.0, -3.2]];
  for (let s = 1; s < ant.length; s++) seg(ant[s - 1], ant[s]);
  // mounting holes
  [[-4.6, -3.1], [4.6, -3.1], [-4.6, 3.1], [4.6, 3.1]].forEach(([x, z]) => { const o = new T.Mesh(new T.TorusGeometry(.18, .07, 8, 24), gold); o.rotation.x = Math.PI / 2; o.position.set(x, TOP + .01, z); G.add(o); });

  // LEDs + glow sprites
  const glowTex = tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const glow = (c, s) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); sp.scale.set(s, s, 1); G.add(sp); return sp; };
  const ledMat = c => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1, roughness: .3 });
  const pwr = box(.3, .14, .18, ledMat(0x20d47a), 3.35, TOP + .07, 2.55); const pwrG = glow(0x20d47a, 1.1); pwrG.position.set(3.35, TOP + .3, 2.55);
  const st = box(.3, .14, .18, ledMat(0xff8a2a), 4.0, TOP + .07, 2.55); const stG = glow(0xff8a2a, 1.4); stG.position.set(4.0, TOP + .3, 2.55);

  // signal pulses travelling along traces
  const pulses = [];
  const pulseColors = [0xffd34a, 0x35d4f2, 0xff5cb0, 0xffb066];
  function newPulse(q) {
    const pts = traces[Math.floor(Math.random() * traces.length)];
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    q.pts = Math.random() < .5 ? pts : pts.slice().reverse(); if (q.pts !== pts) { const tot = L[L.length - 1]; q.L = L.map(x => tot - x).reverse(); } else q.L = L;
    q.s = 0; q.v = 1.4 + Math.random() * 1.6; q.sp.material.color.setHex(pulseColors[Math.floor(Math.random() * 4)]);
  }
  for (let i = 0; i < (mobile ? 8 : 16); i++) { const q = { sp: glow(0xffffff, .55) }; newPulse(q); q.s = Math.random() * q.L[q.L.length - 1]; pulses.push(q); }
  const pAt = (q) => { let i = 1; while (i < q.L.length - 1 && q.L[i] < q.s) i++; const a = q.pts[i - 1], b = q.pts[i], t = (q.s - q.L[i - 1]) / ((q.L[i] - q.L[i - 1]) || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };

  // sizing
  const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1.1 ? 38 : 32; cam.updateProjectionMatrix(); render(); };
  const boardRO = new ResizeObserver(fit); boardRO.observe(host);

  // follow the chosen board colour and theme
  const recolor = () => { edge.color.set(css('--mask') || '#0b6e4f').multiplyScalar(.55); copper.color.set(css('--copper') || '#c8742b'); };
  themeListeners.push(() => { drawSilk(silk.image.getContext('2d'), 1024, 716); silk.needsUpdate = true; recolor(); render(); });
  recolor();

  // interaction
  let tx = 0, ty = 0, rx = 0, ry = 0;
  const onMove = e => { const r = host.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2; if (reduce) render(); };
  addEventListener('pointermove', onMove, { passive: true });
  host.addEventListener('pointerleave', () => { tx = ty = 0; });

  function pose(t) {
    rx += (ty * .22 - rx) * .06; ry += (tx * .45 - ry) * .06;
    const sc = Math.min(1, scrollY / innerHeight);
    G.rotation.set(-.05 + rx + sc * .25, -.45 + ry + (reduce ? 0 : Math.sin(t * .25) * .08) + sc * .6, reduce ? 0 : Math.sin(t * .4) * .03);
    G.position.y = reduce ? 0 : Math.sin(t * .8) * .08;
  }
  function render() { pose(performance.now() / 1000); renderer.render(scene, cam); }

  let run = !reduce, onScreen = true, raf = 0, last = performance.now();
  function tick(now) {
    const t = now / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    pose(t);
    const blink = Math.floor(t) % 2 === 0; // 1 Hz blinky
    st.material.emissiveIntensity = blink ? 1.6 : .08; stG.visible = blink;
    pwrG.material.opacity = .75 + Math.sin(t * 3) * .15;
    pulses.forEach(q => { q.s += q.v * dt; if (q.s > q.L[q.L.length - 1]) newPulse(q); const [x, z] = pAt(q); q.sp.position.set(x, TOP + .08, z); });
    renderer.render(scene, cam);
    if (run && onScreen && !document.hidden) raf = requestAnimationFrame(tick);
  }
  const start = () => { cancelAnimationFrame(raf); if (run && onScreen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const boardIO = new IntersectionObserver(es => { onScreen = es[0].isIntersecting; start(); }); boardIO.observe(host);
  document.addEventListener('visibilitychange', start);
  if (reduce) { pulses.forEach(q => { const [x, z] = pAt(q); q.sp.position.set(x, TOP + .08, z); }); addEventListener('scroll', render, { passive: true }); }
  fit(); start();
}
safe('board', () => { if (window.THREE) initBoard(); else addEventListener('load', () => safe('board-late', initBoard)); });

/* ================= OSCILLOSCOPE ================= */
safe('scope', () => {
  const cv = $('#scope'), g = cv.getContext('2d'), out = $('#readout');
  const on = [true, true, true, false];
  let w = 0, h = 0, dpr = 1, running = !reduce, t0 = performance.now(), tFrozen = 0, raf = 0, onScreen = false;
  const COL = ['#f2d33a', '#35d4f2', '#ff5cb0', '#6aa8ff'];
  const MSG = 'HI, I AM AASH. FIRMWARE ENGINEER. ';
  const BIT = .22, FRAME = 10, GAP = 2;

  const fit = () => { dpr = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; draw(curT()); };
  const scopeRO = new ResizeObserver(fit); scopeRO.observe(cv);
  const curT = () => running ? (performance.now() - t0) / 1000 : tFrozen;

  function uart(tau) {
    const fl = (FRAME + GAP) * BIT, n = Math.floor(tau / fl), k = ((n % MSG.length) + MSG.length) % MSG.length;
    const within = tau - n * fl, bit = Math.floor(within / BIT), code = MSG.charCodeAt(k);
    let v = 1; if (bit === 0) v = 0; else if (bit >= 1 && bit <= 8) v = (code >> (bit - 1)) & 1;
    return { v, k, start: n * fl, ch: MSG[k] };
  }
  function draw(t) {
    if (!w) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#040908'; g.fillRect(0, 0, w, h);
    const dx = w / 10, dy = h / 8;
    g.strokeStyle = 'rgba(120,170,150,.16)'; g.lineWidth = 1; g.beginPath();
    for (let i = 1; i < 10; i++) { g.moveTo(i * dx, 0); g.lineTo(i * dx, h); }
    for (let i = 1; i < 8; i++) { g.moveTo(0, i * dy); g.lineTo(w, i * dy); }
    g.stroke();
    g.strokeStyle = 'rgba(160,210,190,.3)'; g.beginPath();
    for (let i = 0; i <= 50; i++) { g.moveTo(i * dx / 5, h / 2 - 3); g.lineTo(i * dx / 5, h / 2 + 3); }
    for (let i = 0; i <= 40; i++) { g.moveTo(w / 2 - 3, i * dy / 5); g.lineTo(w / 2 + 3, i * dy / 5); }
    g.stroke();

    const speed = 1.1, steps = Math.max(200, Math.round(w));
    const duty = .5 + .4 * Math.sin(t * .9);
    const trace = (ci, y0, amp, f) => {
      if (!on[ci]) return;
      g.beginPath();
      for (let i = 0; i <= steps; i++) { const x = i / steps * w, tau = i / steps * 10 + t * speed; const y = y0 - f(tau) * amp; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.strokeStyle = COL[ci]; g.globalAlpha = .25; g.lineWidth = 5; g.stroke();
      g.globalAlpha = 1; g.lineWidth = 1.8; g.stroke();
      g.fillStyle = COL[ci]; g.font = '600 11px "JetBrains Mono",monospace'; g.fillText(ci + 1 + '', 6, y0 - 4);
    };
    // CH1: sensor-like sine with a harmonic and a little noise
    trace(0, dy * 1.6, dy * 1.05, tau => Math.sin(tau * 2.4) + .18 * Math.sin(tau * 7.2 + 1) + (Math.random() - .5) * .05);
    // CH2: PWM with breathing duty
    trace(1, dy * 4.1, dy * .9, tau => ((tau / 1.25) % 1 < duty ? 1 : 0) - .5);
    // CH3: UART frames
    trace(2, dy * 6.3, dy * .8, tau => uart(tau).v - .5);
    if (on[2]) {
      g.font = '600 11px "JetBrains Mono",monospace'; g.textAlign = 'center';
      const fl = (FRAME + GAP) * BIT, first = Math.floor((t * speed) / fl) - 1;
      for (let n = first; n < first + 10 / fl + 2; n++) {
        const s = n * fl, x0 = (s - t * speed) / 10 * w, x1 = (s + FRAME * BIT - t * speed) / 10 * w;
        if (x1 < 0 || x0 > w) continue;
        const u = uart(s + BIT / 2);
        g.fillStyle = 'rgba(255,92,176,.18)'; g.strokeStyle = 'rgba(255,92,176,.7)'; g.lineWidth = 1;
        const yb = dy * 6.3 - dy * 1.25;
        g.beginPath(); g.rect(x0 + 1, yb - 9, x1 - x0 - 2, 16); g.fill(); g.stroke();
        g.fillStyle = '#ffc4e3'; g.fillText(u.ch === ' ' ? '␠' : u.ch, (x0 + x1) / 2, yb + 3);
      }
      g.textAlign = 'start';
    }
    // CH4: I2C SCL bursts
    trace(3, dy * 7.55, dy * .45, tau => { const ph = tau % 3; return ph < 2 ? ((ph * 9) % 1 < .5 ? .5 : -.5) : .5; });
    // trigger marker
    g.fillStyle = '#f2d33a'; g.beginPath(); g.moveTo(w - 2, dy * 1.6 - 5); g.lineTo(w - 10, dy * 1.6); g.lineTo(w - 2, dy * 1.6 + 5); g.fill();

    out.innerHTML = [
      on[0] && `<span style="color:${COL[0]}"><b>CH1</b> 1.00 kHz · 3.28 Vpp</span>`,
      on[1] && `<span style="color:${COL[1]}"><b>CH2</b> PWM duty ${Math.round(duty * 100)}%</span>`,
      on[2] && `<span style="color:${COL[2]}"><b>CH3</b> UART 115200 8N1</span>`,
      on[3] && `<span style="color:${COL[3]}"><b>CH4</b> I2C SCL 400 kHz</span>`,
      `<span>200 µs/div</span>`
    ].filter(Boolean).join('');
  }
  function loop() { draw(curT()); if (running && onScreen && !document.hidden) raf = requestAnimationFrame(loop); }
  const go = () => { cancelAnimationFrame(raf); if (running && onScreen) raf = requestAnimationFrame(loop); };
  const scopeIO = new IntersectionObserver(es => { onScreen = es[0].isIntersecting; go(); }); scopeIO.observe(cv);
  document.addEventListener('visibilitychange', go);

  $$('.ch[data-ch]').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.ch; on[i] = !on[i]; b.classList.toggle('on', on[i]); b.setAttribute('aria-pressed', on[i]); draw(curT());
  }));
  const stop = $('#stopBtn'), runL = $('#runLbl');
  const setRun = r => { if (!r) tFrozen = curT(); else t0 = performance.now() - tFrozen * 1000; running = r; stop.setAttribute('aria-pressed', !r); stop.textContent = r ? 'Stop' : 'Run'; runL.textContent = r ? 'RUN' : 'STOP'; runL.classList.toggle('stopped', !r); go(); };
  stop.addEventListener('click', () => setRun(!running));
  if (reduce) { tFrozen = 1.3; setRun(false); }
});

/* ================= MULTIMETER ================= */
safe('dmm', () => {
  const svg = $('#seg'), unit = $('#dmmUnit'), cap = $('#dmmCap'), knob = $('#dmmKnob'), modesEl = $('#dmmModes');
  const yrs = yearsSince(START_FULLTIME);
  const MODES = [
    { k: 'YRS', v: yrs.toFixed(1), u: 'yrs', c: 'Years as a full-time embedded engineer, counted live from June 2023.' },
    { k: 'BAT', v: '47', u: '% more', c: 'Battery life gained on the insulin pump, from 15 to 22 hours, with STOP and STANDBY modes.' },
    { k: 'MCU', v: '7', u: 'families', c: 'Microcontroller families I have shipped firmware on: STM32, nRF52, ESP32, MSP430, ATmega, LPC2148 and Raspberry Pi.' },
    { k: 'BUS', v: '8', u: 'buses', c: 'Buses and radios I bring up: I2C, I2S, SPI, UART, USB, CAN, BLE and ESP-NOW.' },
    { k: 'PRJ', v: String(PROJECTS.length + FREELANCE.length), u: 'builds', c: 'Projects on this page, including the ones I built with students.' },
    { k: 'GPA', v: '8.60', u: '/ 10', c: 'B.Tech CGPA in Electronics and Telecommunication, KJ Somaiya, 2023.' }
  ];
  // 7-segment geometry (digit box 40x68)
  const S = { a: 'M6 2h28l-5 6H11z', b: 'M35 4l3 4v23l-4 3-4-4V9z', c: 'M35 37l3 4v23l-3 4-5-5V41z', d: 'M6 66h28l-5-6H11z', e: 'M5 37l4 4v22l-4 4-3-4V41z', f: 'M5 4l5 5v21l-4 4-4-3V8z', g: 'M7 34l4-4h18l4 4-4 4H11z' };
  const MAP = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcfgd', '-': 'g', ' ': '' };
  const ND = 4;
  svg.innerHTML = Array.from({ length: ND }, (_, i) => `<g transform="translate(${12 + i * 52},6)">${Object.entries(S).map(([k, d]) => `<path data-s="${k}" d="${d}" class="off"/>`).join('')}<circle cx="45" cy="66" r="3.4" class="off" data-s="dp"/></g>`).join('');
  const digits = $$('g', svg);
  function show(str) {
    let chars = [], dps = [];
    for (const ch of str) { if (ch === '.') dps[chars.length - 1] = true; else chars.push(ch); }
    while (chars.length < ND) { chars.unshift(' '); dps.unshift(false); }
    digits.forEach((dg, i) => $$('[data-s]', dg).forEach(p => { const s = p.dataset.s; p.setAttribute('class', (s === 'dp' ? dps[i] : (MAP[chars[i]] || '').includes(s)) ? 'on' : 'off'); }));
  }
  modesEl.innerHTML = MODES.map((m, i) => `<li><button type="button" data-i="${i}" aria-pressed="false">${m.k}</button></li>`).join('');
  let cur = -1, auto = !reduce, timer = 0, scr = 0;
  function set(i) {
    cur = (i + MODES.length) % MODES.length; const m = MODES[cur];
    $('.pointer', knob).style.transform = `rotate(${-100 + cur * 40}deg)`;
    $$('button', modesEl).forEach((b, j) => b.setAttribute('aria-pressed', j === cur));
    unit.textContent = m.u; cap.textContent = m.c;
    clearInterval(scr);
    if (reduce) { show(m.v); return; }
    let n = 0; scr = setInterval(() => { if (++n > 7) { clearInterval(scr); show(m.v); return; } show(String(Math.floor(Math.random() * 9999)).padStart(4, ' ')); }, 55);
  }
  const stopAuto = () => { auto = false; clearInterval(timer); };
  knob.addEventListener('click', () => { stopAuto(); set(cur + 1); });
  modesEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stopAuto(); set(+b.dataset.i); } });
  set(0);
  if (auto) timer = setInterval(() => { if (!document.hidden) set(cur + 1); }, 3600);
});

/* ================= PINOUT ================= */
safe('pinout', () => {
  const el = $('#pinout');
  const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pins = [];
  const parse = (str, grp) => { const [nm, kw = ''] = str.split('|'); const p = { nm, grp, kws: kw ? kw.split(',') : [] }; pins.push(p); return p; };
  const groupsL = SKILLS.left.map(([g, l]) => [g, l.map(x => parse(x, g))]);
  const groupsR = SKILLS.right.map(([g, l]) => [g, l.map(x => parse(x, g))]);
  const total = pins.length;
  let num = 0, back = total + 1, idx = 0;
  const side = (groups, cls, numFn) => `<div class="side ${cls}">${groups.map(([g, list]) =>
    `<div class="grp">${g}</div>` + list.map(p => `<div class="pin" tabindex="0" role="button" aria-pressed="false" data-i="${idx++}"><span class="leg"><i></i></span><span class="num">${numFn()}</span><span class="nm">${esc(p.nm)}</span></div>`).join('')).join('')}</div>`;
  el.innerHTML = side(groupsL, 'l', () => ++num) +
    `<div class="ic" id="ic"><span class="dot"></span><b>AS-EMB</b><span>Embedded firmware engineer</span><span>${total}-pin package</span><div class="rd" id="icRd" aria-live="polite"></div></div>` +
    side(groupsR, 'r', () => --back);
  el.insertAdjacentHTML('afterend', '<p class="pinmsg" id="pinmsg"></p>');
  const ic = $('#ic'), rd = $('#icRd'), msg = $('#pinmsg'), bar = $('#pinbar'), barTxt = $('#pinbarTxt');
  const pinEls = $$('.pin', el);
  const targets = () => [...$$('#cards .card'), ...$$('#roles .rcard')];
  const rxs = new Map();
  const rx = k => { if (!rxs.has(k)) rxs.set(k, new RegExp('(^|[^a-z0-9])' + k.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'))); return rxs.get(k); };
  const hits = p => p.kws.length ? targets().filter(t => p.kws.some(k => rx(k).test(t.dataset.k || ''))) : [];
  const label = t => t.querySelector('h3').textContent + (t.classList.contains('rcard') ? ', ' + t.querySelector('.org').firstChild.textContent.trim() : '');
  const sel = new Set();
  const selPins = () => [...sel].map(i => pins[i]).filter(p => p.kws.length);
  const selHits = () => { const all = new Set(); selPins().forEach(p => hits(p).forEach(t => all.add(t))); return [...all]; };

  function readout(p) {
    if (!p) {
      if (selPins().length) { const n = selHits().length; rd.innerHTML = `<b>${sel.size} pin${sel.size > 1 ? 's' : ''} lit</b><small>${n} matching item${n === 1 ? '' : 's'} highlighted below</small>`; }
      else rd.innerHTML = '<small>Point at a pin to read it</small>';
      return;
    }
    const m = hits(p);
    rd.innerHTML = `<b>${esc(p.nm)}</b><small>${esc(p.grp)}</small>` + (!p.kws.length ? '<span>Part of my everyday toolkit</span>'
      : m.length ? m.slice(0, 3).map(t => `<span>${esc(label(t))}</span>`).join('') + (m.length > 3 ? `<small>and ${m.length - 3} more</small>` : '')
      : '<span>In my toolkit, not in a listed project yet</span>');
  }
  function apply() {
    const sp = selPins(), H = new Set(selHits());
    targets().forEach(t => { t.classList.toggle('hit', sp.length > 0 && H.has(t)); t.classList.toggle('dim', sp.length > 0 && !H.has(t)); });
    pinEls.forEach((e, i) => { e.classList.toggle('lit', sel.has(i)); e.setAttribute('aria-pressed', sel.has(i)); });
    const names = [...sel].map(i => pins[i].nm).join(', ');
    if (sp.length) {
      const cards = [...H].filter(t => t.classList.contains('card')).length, roles = H.size - cards;
      const txt = `Lit pins: ${names}. ${cards} project${cards === 1 ? '' : 's'} and ${roles} role${roles === 1 ? '' : 's'} match.`;
      barTxt.textContent = txt; bar.hidden = false;
      msg.innerHTML = `${esc(txt)} <a href="#projects">See them</a> · <button type="button" class="linkish" id="pinClear2">Clear</button>`;
    } else { bar.hidden = true; msg.textContent = sel.size ? `Lit pins: ${names}. These are part of my everyday toolkit.` : ''; }
    readout(null);
  }
  const clear = () => { sel.clear(); apply(); ic.classList.remove('live'); };
  $('#pinClear').addEventListener('click', clear);
  msg.addEventListener('click', e => { if (e.target.id === 'pinClear2') clear(); });
  const enter = e => { const pe = e.target.closest('.pin'); if (!pe) return; ic.classList.add('live'); readout(pins[+pe.dataset.i]); };
  el.addEventListener('pointerover', enter);
  el.addEventListener('focusin', enter);
  el.addEventListener('pointerleave', () => { ic.classList.toggle('live', sel.size > 0); readout(null); });
  el.addEventListener('focusout', e => { if (!el.contains(e.relatedTarget)) { ic.classList.toggle('live', sel.size > 0); readout(null); } });
  const toggle = pe => { const i = +pe.dataset.i; if (sel.has(i)) sel.delete(i); else sel.add(i); apply(); readout(pins[i]); ic.classList.toggle('live', sel.size > 0); };
  el.addEventListener('click', e => { const pe = e.target.closest('.pin'); if (pe) toggle(pe); });
  el.addEventListener('keydown', e => { const pe = e.target.closest('.pin'); if (pe && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(pe); } });
  readout(null);
});

/* ================= PROJECTS ================= */
safe('projects', () => {
  const wrap = $('#cards'), fl = $('#filters');
  const W = {
    cool: x => .75 - .55 * (1 - Math.exp(-4 * x) * Math.cos(9 * x)),
    burst: x => (Math.floor(x * 12) % 3 === 0 ? ((x * 120) % 1 < .5 ? .75 : .45) : .3) ,
    rise: x => .2 + .55 / (1 + Math.exp(-(x - .45) * 12)) + Math.sin(x * 90) * .015,
    spray: x => ((x * 5) % 1 < .08 ? .85 : .25),
    flow: x => .18 + .62 * Math.exp(-(((x - .42) / .17) ** 2)) + Math.sin(x * 140) * .01,
    dtmf: x => .5 + .18 * Math.sin(x * 60) + .14 * Math.sin(x * 97),
    code: x => ([1, 3, 4, 7, 9, 10, 13, 16, 17, 19, 22, 24, 25, 28].includes(Math.floor(x * 30)) ? .78 : .3),
    code2: x => ([2, 3, 5, 8, 9, 11, 14, 15, 18, 20, 23, 26, 27].includes(Math.floor(x * 30)) ? .78 : .3),
    battery: x => .3 + .5 * Math.exp(-x * 1.1) * (x < .55 ? 1 : .95) - (x > .55 ? (x - .55) * .25 : 0) + ((x * 40) % 1 < .06 ? .08 : 0)
  };
  const art = (p, i) => {
    if (p.img) return `<img src="${p.img}" alt="${p.name}" loading="lazy">`;
    const f = W[p.wave], n = 220;
    const pts = Array.from({ length: n + 1 }, (_, k) => `${(k / n * 320).toFixed(1)},${(180 - f(k / n) * 180).toFixed(1)}`).join(' ');
    const grid = Array.from({ length: 9 }, (_, k) => `<path d="M${k * 40} 0V180"/>`).join('') + Array.from({ length: 5 }, (_, k) => `<path d="M0 ${k * 45}H320"/>`).join('');
    return `<svg viewBox="0 0 320 180" preserveAspectRatio="none" aria-hidden="true">
      <g stroke="rgba(255,255,255,.08)" stroke-width="1">${grid}</g>
      <g stroke="rgba(224,138,60,.45)" stroke-width="3" fill="none"><path d="M0 ${30 + i * 9}H${60 + i * 10}l30 30H320"/><circle cx="${60 + i * 10}" cy="${30 + i * 9}" r="5"/></g>
      <polyline points="${pts}" fill="none" stroke="rgba(242,211,58,.35)" stroke-width="7" vector-effect="non-scaling-stroke"/>
      <polyline points="${pts}" fill="none" stroke="#f9e889" stroke-width="2.2" vector-effect="non-scaling-stroke"/>
    </svg><span class="art-tag">Photo coming soon</span>`;
  };
  const gh = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.5 7.5 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.8-3.6 4 .3.3.6.8.6 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 8 0z"/></svg>';
  wrap.innerHTML = PROJECTS.map((p, i) => `<article class="card rv${p.featured ? ' featured' : ''}" data-cat="${p.cat.join(' ')}" data-k="${(p.name + ' ' + p.tags.join(' ') + ' ' + p.text).toLowerCase().replace(/"/g, '')}">
    <div class="art${p.img ? ' has-photo' : ''}">${art(p, i)}</div>
    <div class="body"><div class="ref">${p.ref} · ${p.kind}${p.featured ? ' <span class="feat">Featured</span>' : ''}</div>
    <h3>${p.name}</h3><p>${p.text}</p>${p.more ? `<p class="more">${p.more}</p>` : ''}
    <ul class="tags">${p.tags.map(t => `<li>${t}</li>`).join('')}</ul>
    ${p.url ? `<a class="go" href="${p.url}" target="_blank" rel="noopener">${gh}View the code on GitHub</a>` : `<span class="go none">${p.note || 'Code not public yet'}</span>`}
    </div></article>`).join('');
  fl.innerHTML = FILTERS.map(([k, l], i) => `<button type="button" data-f="${k}" aria-pressed="${i === 0}">${l}</button>`).join('');
  fl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', fl).forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.card', wrap).forEach(c => c.classList.toggle('hide', b.dataset.f !== 'all' && !c.dataset.cat.split(' ').includes(b.dataset.f)));
  });
  $('#freelanceCards').innerHTML = FREELANCE.map((f, i) => `<article class="card rv">
    <div class="art placeholder-art"><svg viewBox="0 0 100 60" aria-hidden="true"><rect x="30" y="14" width="40" height="30" rx="4"/><circle cx="50" cy="29" r="8"/><path d="M38 14l4-6h16l4 6"/></svg><span>Photo coming soon</span></div>
    <div class="body"><div class="ref">F${i + 1} · Built with students</div><h3>${f.name}</h3><p>${f.text}</p><ul class="tags">${f.tags.map(t => `<li>${t}</li>`).join('')}</ul></div></article>`).join('');
  if (finePointer && !reduce) $$('.card').forEach(c => {
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `rotateX(${-y * 7}deg) rotateY(${x * 9}deg) translateZ(6px)`; });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
});

/* ================= EXPERIENCE: timing diagram ================= */
safe('timing', () => {
  const tl = $('#timing'), rl = $('#roles');
  const now = new Date(), tNow = now.getFullYear() + now.getMonth() / 12;
  const T0 = 2021.5, T1 = tNow + .15, pct = t => ((t - T0) / (T1 - T0) * 100);
  const ym = ([y, m]) => y + (m - 1) / 12;
  const fmt = ([y, m]) => `${MONTHS[m - 1]} ${y}`;
  const rows = ROLES.map((r, i) => {
    const a = ym(r.from), b = r.to ? ym(r.to) + 1 / 12 : tNow;
    return `<div class="trow"><span class="sig">${r.sig}</span><div class="lane"><button type="button" class="pulse${r.to ? '' : ' live'}" data-i="${i}" style="--c:var(${r.c});left:${pct(a)}%;width:${pct(b) - pct(a)}%" aria-label="${r.title} at ${r.org}">${r.title}</button></div></div>`;
  }).join('');
  let ticks = ''; for (let y = 2022; y <= Math.floor(T1); y++) ticks += `<span style="left:${pct(y)}%">${y}</span>`;
  tl.innerHTML = rows + `<div class="axis">${ticks}</div>`;
  rl.innerHTML = ROLES.map((r, i) => `<article class="rcard rv${i < 2 ? ' big' : ''}" id="role${i}" style="--c:var(${r.c})" data-k="${(r.org + ' ' + r.title + ' ' + r.pts.join(' ')).toLowerCase().replace(/"/g, '')}"><div class="when">${fmt(r.from)} to ${r.to ? fmt(r.to) : 'now'}</div><h3>${r.title}</h3><div class="org">${r.org}${r.small ? ` <small>${r.small}</small>` : ''}</div>${r.before ? `<div class="before">Earlier: ${r.before}</div>` : ''}<ul>${r.pts.map(t => `<li>${t}</li>`).join('')}</ul></article>`).join('');
  const sel = i => { $$('.pulse', tl).forEach(p => p.classList.toggle('sel', +p.dataset.i === i)); $$('.rcard', rl).forEach((c, j) => c.classList.toggle('sel', j === i)); };
  tl.addEventListener('click', e => { const p = e.target.closest('.pulse'); if (p) { sel(+p.dataset.i); $('#role' + p.dataset.i).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); } });
  tl.addEventListener('pointerover', e => { const p = e.target.closest('.pulse'); if (p) sel(+p.dataset.i); });
});

/* ================= CONTACT: serial console ================= */
safe('term', () => {
  const pre = $('#term');
  const L = [
    ['d', '$ screen /dev/ttyUSB0 115200'],
    ['', '[boot] AS-MCU rev C, core clock 168 MHz'],
    ['', '[ ok ] ADC, DMA, TIM2, USART2 initialised'],
    ['', '[ ok ] STOP mode idle current cut, battery life +47%'],
    ['k', '> whoami'],
    ['', 'Aash Shah, embedded systems engineer, Bengaluru'],
    ['k', '> status'],
    ['', 'open to embedded roles: aerospace, defence, IoT, deep tech'],
    ['k', '> contact --list'],
    ['', 'email     aashwork11@gmail.com'],
    ['', 'linkedin  linkedin.com/in/aash-shah20'],
    ['', 'github    github.com/aash205'],
    ['k', '> ']
  ];
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const render = (n, partial) => { pre.innerHTML = L.slice(0, n).map(([c, t]) => `<span class="${c}">${esc(t)}</span>`).join('\n') + (partial != null ? (n ? '\n' : '') + `<span class="${L[n][0]}">${esc(partial)}</span>` : '') + '<span class="cur"></span>'; };
  if (reduce) { render(L.length); return; }
  render(0, '');
  let started = false;
  const termIO = new IntersectionObserver(es => {
    if (!es[0].isIntersecting || started) return; started = true; termIO.disconnect();
    let line = 0, ch = 0;
    const step = () => {
      if (line >= L.length) { render(L.length); return; }
      const [c, t] = L[line];
      if (c === 'k' || c === 'd') { ch++; render(line, t.slice(0, ch)); if (ch >= t.length) { line++; ch = 0; setTimeout(step, 260); } else setTimeout(step, 38); }
      else { line++; render(line); setTimeout(step, 140); }
    };
    step();
  }, { threshold: .4 });
  termIO.observe(pre);
});

/* ================= REVEAL ON SCROLL ================= */
safe('reveal', () => {
  if (reduce || !('IntersectionObserver' in window)) return;
  $$('.sheet, .photo, .pinout, .timing, .edu-card, .paper, .clinks, .term, .bench-grid > *, .sec-title').forEach(e => e.classList.add('rv'));
  const revealIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(e => revealIO.observe(e));
});
}

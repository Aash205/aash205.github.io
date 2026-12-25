/* Aash Shah portfolio · plain JS, Three.js (r149 UMD) for the hero board */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)').matches; // set by the device, often by battery saver
const reduce = lessMotion && root.dataset.motion !== 'on'; // the visitor can still ask for animations
const finePointer = matchMedia('(pointer: fine)').matches;
const css = n => getComputedStyle(root).getPropertyValue(n).trim();
const safe = (name, fn) => { try { fn(); } catch (e) { console.warn(name, e); } };
const themeListeners = [];

/* ================= DATA (edit here) ================= */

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
  { ref: 'U10', name: 'Uroflowmetry and Urodynamics', kind: 'Research · Sensing', cat: ['sensing'], tags: ['Ultrasound', 'Piezo array', 'Shear wave elastography', 'Signal Acquisition'], img: 'img/uroflowmetry.jpg', full: true,
    text: 'A research project to make urodynamic measurement non-invasive \u2014 replacing catheter-based testing with ultrasound and shear wave elastography. First step was building a piezo-based ultrasound transducer array.',
    url: '' }
];
const FILTERS = [['all', 'All'], ['lowpower', 'Low power'], ['rtos', 'RTOS'], ['wireless', 'Wireless'], ['protocol', 'Protocols'], ['control', 'Control'], ['sensing', 'Sensing']];

// Side projects. Add a photo for each.
const SIDE_PROJECTS = [
  { name: 'AquaCheck', tags: ['pH', 'TDS', 'Turbidity', 'Colour', 'Temperature', 'Local web server'],
    text: 'A multi-sensor water quality monitor that measures pH, colour, TDS, turbidity and temperature, then classifies the sample into a quality category. A local web server logs the data and shows live readings.' },
  { name: 'FlexTrack', tags: ['ESP', 'BNO085 IMU', 'ESP-NOW', 'Web app'],
    text: 'A wearable knee angle tracker for physiotherapy patients. Two ESP nodes with BNO085 IMUs communicate over ESP-NOW, and a web app tracks the joint angle and counts repetitions.' },
  { name: 'Smart Walker for the Elderly', tags: ['Fall detection', 'Heart rate', 'SpO2', 'CO2'],
    text: 'An assistive walker that detects falls and monitors vital signs, including heart rate, SpO2 and CO2.' },
  { name: 'VibeGuard', tags: ['Ultrasonic', 'Vibration', 'ADC', 'High-brightness LED'],
    text: 'A hiking stick that wards off reptiles and other animals using vibration and ultrasonic frequencies. A large built-in LED light helps the user see the path in the dark.' }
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

/* ================= THEME + NAV ================= */
safe('theme', () => {
  const btn = $('#themeBtn'), meta = $('meta[name=theme-color]');
  const sync = () => { btn.setAttribute('aria-label', 'Switch to ' + (root.dataset.theme === 'dark' ? 'light' : 'dark') + ' mode'); if (meta) meta.content = css('--bg'); };
  sync();
  btn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('as-theme', root.dataset.theme); } catch (e) {}
    sync();
  });
  new MutationObserver(() => { sync(); themeListeners.forEach(f => { try { f(); } catch (e) { console.warn('theme', e); } }); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
});

safe('nav', () => {
  const menu = $('#menuBtn'), links = $('.links');
  const shut = () => { links.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { shut(); menu.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.nav')) shut(); });
  const bar = $('#progress'), prog = () => { bar.style.transform = `scaleX(${scrollY / Math.max(1, root.scrollHeight - innerHeight)})`; };
  addEventListener('scroll', prog, { passive: true }); addEventListener('resize', prog); prog();
  menu.addEventListener('click', () => { const o = links.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });
  $$('a', links).forEach(a => a.addEventListener('click', shut));
  matchMedia('(min-width:1121px)').addEventListener('change', shut); // same width as the menu breakpoint in style.css
  const map = new Map($$('a', links).map(a => [a.getAttribute('href').slice(1), a]));
  const navIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { map.forEach(a => a.classList.remove('act')); map.get(e.target.id)?.classList.add('act'); }
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => navIO.observe(s));
  $('#yr').textContent = new Date().getFullYear();
});

/* ================= MOTION CHOICE + EXPANDERS ================= */
safe('motion', () => {
  if (!lessMotion) return;
  const n = $('#motionNote'), b = $('button', n);
  $('span', n).textContent = reduce ? 'Your device asks for less motion, so animations are off.' : 'Animations are on for this site.';
  b.textContent = reduce ? 'Play animations' : 'Turn them off';
  b.addEventListener('click', () => { try { if (reduce) localStorage.setItem('as-motion', 'on'); else localStorage.removeItem('as-motion'); } catch (e) {} location.reload(); });
  n.hidden = false;
});

// Phones fold long text behind a button; wider screens always show it (see .xp in style.css)
const expand = (b, on) => { b.setAttribute('aria-expanded', on); document.getElementById(b.getAttribute('aria-controls')).classList.toggle('open', on); };
document.addEventListener('click', e => { const b = e.target.closest('.xp-btn'); if (b) expand(b, b.getAttribute('aria-expanded') !== 'true'); });

/* ================= BACKGROUND: PCB traces + schematic symbols ================= */
safe('bg', () => {
  const cv = $('#bg'), ctx = cv.getContext('2d');
  let W, H, dpr, traces = [], layer, spark, pulses = [], raf = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

  function build() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    layer = document.createElement('canvas'); layer.width = cv.width; layer.height = cv.height;
    const g = layer.getContext('2d'); g.scale(dpr, dpr);
    const tr = css('--trace'), sym = css('--sym');
    spark = document.createElement('canvas'); spark.width = spark.height = 48;
    const sg = spark.getContext('2d'); sg.fillStyle = sg.shadowColor = css('--pulse'); sg.shadowBlur = 16; sg.beginPath(); sg.arc(24, 24, 7, 0, 7); sg.fill();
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
    while (pulses.length < Math.min(22, traces.length)) spawn();
    pulses = pulses.filter(q => (q.s += q.v * dt) < q.len);
    pulses.forEach(q => { for (let k = 0; k < 5; k++) { const [x, y] = at(q, Math.max(0, q.s - k * 6)); ctx.globalAlpha = .55 * (1 - k / 5); const r = 9 - k; ctx.drawImage(spark, x - r, y - r, r * 2, r * 2); } });
    ctx.globalAlpha = 1;
    if (visible) raf = requestAnimationFrame(frame);
  }
  function draw() { cancelAnimationFrame(raf); build(); if (reduce) { ctx.drawImage(layer, 0, 0); } else { pulses = []; last = performance.now(); raf = requestAnimationFrame(frame); } }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(innerWidth - W) > 40 || Math.abs(innerHeight - H) > 160) draw(); }, 200); });
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; cancelAnimationFrame(raf); if (visible && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf); });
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
  try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);
  host.classList.add('ready');

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(32, 1, .1, 100);
  cam.position.set(0, 10.5, 12.5); cam.lookAt(0, -.4, 0);

  // Studio lighting: softboxes rendered once into an environment map, so metal has something to reflect
  {
    const env = new T.Scene();
    env.add(new T.Mesh(new T.BoxGeometry(40, 24, 40), new T.MeshBasicMaterial({ color: 0x0b0c0e, side: T.BackSide })));
    const panel = (w, h, x, y, z, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    panel(14, 5, 0, 11, -8, 0xffffff, 5); panel(5, 14, -15, 6, 2, 0xcfe4ff, 2.6); panel(5, 12, 15, 5, -4, 0xffd9ad, 3); panel(10, 3, 4, 9, 13, 0xffffff, 1.6);
    const pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, .03).texture; pm.dispose();
  }
  const key = new T.DirectionalLight(0xffffff, 1.7); key.position.set(-5, 11, 5); key.castShadow = true;
  key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); key.shadow.normalBias = .02; key.shadow.radius = 4;
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 2, far: 26 });
  scene.add(key);

  const G = new T.Group(); scene.add(G);
  const BW = 10, BD = 7, TOP = .08, HOLES = [[-4.6, -3.1], [4.6, -3.1], [-4.6, 3.1], [4.6, 3.1]];
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const TW = mobile ? 1536 : 2048, TH = Math.round(TW * BD / BW), U = TW / BW; // U = texture pixels per board unit
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = maxAniso; t.encoding = T.sRGBEncoding; return t; };

  /* geometry helpers: everything sits on y = 0 */
  const rr = (w, d, r) => { const s = new T.Shape(), x = w / 2, y = d / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const slab = (w, h, d, r = .04, b = .02, shape) => { const g = new T.ExtrudeGeometry(shape || rr(w, d, r), { depth: h - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, b); g.rotateX(-Math.PI / 2); return g; };
  const mat = (c, m, r, k = 1) => new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r, envMapIntensity: k });
  const add = (geo, m, x, y, z, to = G) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  const many = (geo, m, list, to = G) => { // list of [x, y, z, rotY, scaleX]
    const im = new T.InstancedMesh(geo, m, list.length), d = new T.Object3D();
    list.forEach(([x, y, z, ry = 0, sx = 1], i) => { d.position.set(x, y, z); d.rotation.y = ry; d.scale.set(sx, 1, 1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; to.add(im); return im;
  };
  const decal = (w, d, map, x, y, z, to, rough = .5) => { const g = new T.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); const o = add(g, new T.MeshStandardMaterial({ map, roughness: rough, metalness: 0, envMapIntensity: .5, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), x, y, z, to); o.castShadow = false; return o; };

  const copper = mat(0xc8742b, .9, .3), silver = mat(0xdfe2e4, 1, .24), gold = mat(0xe8b953, 1, .26), tin = mat(0xc4c8ca, 1, .38);
  const epoxy = mat(0x0c0d0f, 0, .42, .55), plastic = mat(0x0a0b0c, 0, .55, .5), ceramic = mat(0x8a6f49, .05, .55);

  /* board */
  const outline = rr(BW, BD, .3);
  HOLES.forEach(([x, z]) => { const p = new T.Path(); p.absarc(x, -z, .15, 0, Math.PI * 2, true); outline.holes.push(p); });
  const edge = mat(0x083d2c, .05, .6);
  add(slab(BW, .16, BD, .3, .012, outline), edge, 0, -TOP, 0);
  const sx = x => (x + BW / 2) * U, sz = z => (z + BD / 2) * U;
  const drawSilk = g => {
    const mask = css('--mask') || '#0b6e4f';
    g.fillStyle = mask; g.fillRect(0, 0, TW, TH);
    // buried layer: ground pour and stitching vias seen through the solder mask
    g.strokeStyle = 'rgba(255,255,255,.055)'; g.lineWidth = .035 * U;
    for (let x = -4.7; x <= 4.7; x += .24) { const q = Math.abs(x); g.beginPath(); g.moveTo(sx(x), sz(-3.3)); g.lineTo(sx(x), sz(-3.3 + (q % .72) * 1.4 + .3)); g.moveTo(sx(x), sz(3.3)); g.lineTo(sx(x), sz(3.3 - (q % .96) * 1.1 - .3)); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.1)';
    for (let x = -4.2; x <= 4.21; x += .42) [-3.38, 3.4].forEach(z => { g.beginPath(); g.arc(sx(x), sz(z), .03 * U, 0, 7); g.fill(); });
    const ink = g.fillStyle = g.strokeStyle = 'rgba(255,255,255,.92)';
    g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    const txt = (t, x, z, s = .19, w = 600) => { g.font = `${w} ${s * U}px "JetBrains Mono",monospace`; g.fillText(t, sx(x), sz(z)); };
    txt('AASH SHAH', -4.15, 3.3, .27, 600); txt('EMBEDDED', -2.45, 3.3, .2, 400);
    g.textAlign = 'right'; txt('REV C  2026', 4.15, 3.3, .2, 400); g.textAlign = 'left';
    [['J1', 4.12, -2.5], ['U2', -4.3, 2.12], ['Y1', -3.12, 2.42], ['C1', -3.02, -2.95], ['D1', 3.2, 2.24], ['D2', 3.85, 2.24], ['ANT1', 2.75, -2.42], ['USB', -4.85, -.62]].forEach(a => txt(...a, .17, 400));
    // corner brackets around the MCU, plus the pin 1 mark
    g.lineWidth = .028 * U; const b = 1.56, l = .22;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, j]) => { g.beginPath(); g.moveTo(sx(i * (b - l)), sz(j * b)); g.lineTo(sx(i * b), sz(j * b)); g.lineTo(sx(i * b), sz(j * (b - l))); g.stroke(); });
    g.fillStyle = ink; g.beginPath(); g.moveTo(sx(-1.78), sz(-1.78)); g.lineTo(sx(-1.6), sz(-1.78)); g.lineTo(sx(-1.78), sz(-1.6)); g.fill();
    g.strokeRect(sx(-4.18), sz(2.22), .84 * U, .74 * U);
  };
  const silk = tex(TW, TH, drawSilk);
  {
    const g = new T.ShapeGeometry(outline, 12), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / BW + .5, p.getY(i) / BD + .5);
    g.rotateX(-Math.PI / 2);
    add(g, new T.MeshStandardMaterial({ map: silk, roughness: .5, metalness: 0, envMapIntensity: .4 }), 0, TOP + .001, 0).castShadow = false;
  }
  { const ring = new T.RingGeometry(.15, .27, 40); ring.rotateX(-Math.PI / 2); many(ring, gold, HOLES.map(([x, z]) => [x, TOP + .004, z])); }

  /* parts you can point at. Each is a group, so it can lift off the board. */
  const parts = [];
  const part = (name, info, go) => { const g = new T.Group(); g.position.y = TOP; g.userData = { name, info, go, lift: 0, i: parts.length }; G.add(g); parts.push(g); return g; };

  /* U1: LQFP-64 microcontroller */
  const mcu = part('U1 · Microcontroller', 'C, C++, FreeRTOS, ThreadX', '#skills');
  const CH = 2.2, N = 16, pitch = .125;
  {
    add(slab(CH, .13, CH, .09, .03), epoxy, 0, .05, 0, mcu);        // lower moulding
    add(slab(CH - .03, .17, CH - .03, .09, .045), epoxy, 0, .16, 0, mcu); // upper moulding with a chamfer
    const etched = g => {
      const S = 1024; g.clearRect(0, 0, S, S); g.textAlign = 'center'; g.fillStyle = '#e9eeec';
      g.font = '600 172px "JetBrains Mono",monospace'; g.fillText('AS-MCU', S / 2, 470);
      g.fillStyle = '#b4bdb9'; g.font = '400 86px "JetBrains Mono",monospace'; g.fillText('CORTEX-M4', S / 2, 600); g.fillText('2326  IND', S / 2, 712);
      g.strokeStyle = '#e9eeec'; g.lineWidth = 9; g.lineJoin = g.lineCap = 'round'; // small pulse logo
      g.beginPath(); g.moveTo(402, 280); g.lineTo(452, 280); g.lineTo(452, 205); g.lineTo(512, 205); g.lineTo(512, 280); g.lineTo(572, 280); g.lineTo(572, 205); g.lineTo(622, 205); g.stroke();
      const r = g.createRadialGradient(138, 128, 4, 138, 138, 50); r.addColorStop(0, '#000'); r.addColorStop(.82, '#0a0b0c'); r.addColorStop(1, '#4a4f52'); // pin 1 dimple
      g.fillStyle = r; g.beginPath(); g.arc(138, 138, 48, 0, 7); g.fill();
    };
    const chipTex = tex(1024, 1024, etched); mcu.userData.redraw = () => { etched(chipTex.image.getContext('2d')); chipTex.needsUpdate = true; };
    decal(CH - .14, CH - .14, chipTex, 0, .332, 0, mcu, .42);
    // gull-wing lead: out of the body, down, then a flat foot
    const s = new T.Shape(); [[-.04, .185], [.1, .185], [.19, .05], [.36, .05], [.36, 0], [.155, 0], [.07, .135], [-.04, .135]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
    const lead = new T.ExtrudeGeometry(s, { depth: .066, bevelEnabled: false }); lead.translate(CH / 2, 0, -.033);
    const L = [], P = []; const pad = new T.BoxGeometry(.3, .012, .086); pad.translate(CH / 2 + .27, 0, 0);
    for (let k = 0; k < 4; k++) for (let i = 0; i < N; i++) { const v = (i - (N - 1) / 2) * pitch, a = k * Math.PI / 2; const x = v * Math.sin(a), z = v * Math.cos(a); L.push([x, .008, z, a]); P.push([x, TOP + .005, z, a]); }
    many(lead, silver, L, mcu); many(pad, gold, P);
  }

  /* fan-out traces */
  const traces = [], segs = [], joints = [], vias = [];
  for (let side = 0; side < 4; side++) {
    const rot = ([u, v]) => side === 0 ? [u, v] : side === 1 ? [-v, u] : side === 2 ? [-u, -v] : [v, -u];
    const maxOut = side % 2 ? 2.9 : 4.1;
    for (let i = 0; i < N; i++) {
      const v = (i - (N - 1) / 2) * pitch;
      if ((i * 7 + side * 3) % 6 === 0) continue; // unrouted pins
      const out = 1.6, bend = out + Math.abs(v), end = maxOut - ((i * 13 + side * 5) % 4) * .28;
      const pts = [[1.45, v], [out, v], [bend, v * 2], [Math.max(end, bend + .2), v * 2]].map(rot);
      for (let s = 1; s < pts.length; s++) segs.push([pts[s - 1], pts[s]]);
      joints.push(pts[1], pts[2]); vias.push(pts[3]); traces.push(pts);
    }
  }
  const ant = [[2.75, -2.75], [2.75, -3.25], [3, -3.25], [3, -2.75], [3.25, -2.75], [3.25, -3.25], [3.5, -3.25], [3.5, -2.75], [3.75, -2.75], [3.75, -3.25], [4, -3.25], [4, -2.75]];
  const lay = (list, w, m, to, y) => many(new T.BoxGeometry(1, .012, w), m, list.map(([a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1]; return [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, -Math.atan2(dz, dx), Math.hypot(dx, dz)]; }), to);
  lay(segs, .05, copper, G, TOP + .006);
  many(new T.CylinderGeometry(.025, .025, .012, 12), copper, joints.map(([x, z]) => [x, TOP + .006, z]));
  { const g = new T.TorusGeometry(.062, .026, 8, 24); g.rotateX(Math.PI / 2); many(g, gold, vias.map(([x, z]) => [x, TOP + .012, z])); }

  /* antenna */
  const antG = part('ANT1 · 2.4 GHz antenna', 'BLE and ESP-NOW projects', '#projects');
  lay(ant.slice(1).map((p, i) => [ant[i], p]), .075, gold, antG, .008);
  many(new T.CylinderGeometry(.0375, .0375, .012, 12), gold, ant.map(([x, z]) => [x, .008, z]), antG);
  { const hit = add(new T.BoxGeometry(1.5, .2, .75), new T.MeshBasicMaterial({ visible: false }), 3.37, .1, -3, antG); hit.castShadow = hit.receiveShadow = false; }

  /* J1 header */
  const j1 = part('J1 · Pin header', 'Every role so far', '#experience');
  { const z = i => -2.15 + i * .29, a = Array.from({ length: 15 }, (_, i) => i);
    many(slab(.27, .24, .27, .05, .02), plastic, a.map(i => [4.6, 0, z(i)]), j1); many(slab(.075, .72, .075, .01, .012), gold, a.map(i => [4.6, .02, z(i)]), j1); }

  /* USB-C */
  const usb = part('USB · Say hello', 'Plug in and get in touch', '#contact');
  { const s = rr(.86, .34, .165), hole = rr(.76, .24, .118); s.holes.push(hole);
    const shell = new T.ExtrudeGeometry(s, { depth: .95, bevelThickness: .01, bevelSize: .01, bevelOffset: -.01, bevelSegments: 1, curveSegments: 14 }); shell.rotateY(-Math.PI / 2);
    add(shell, silver, -4.2, .18, 0, usb); add(new T.BoxGeometry(.1, .24, .74), plastic, -4.3, .18, 0, usb); add(slab(.7, .06, .5, .02, .01), plastic, -4.72, .15, 0, usb);
    many(new T.BoxGeometry(.3, .02, .05), silver, [-.27, -.09, .09, .27].map(o => [-4.05, .012, o]), usb); }

  /* U2 flash, Y1 crystal, C1 bulk capacitor */
  const u2 = part('U2 · QSPI flash', 'See the driver work', '#projects');
  { add(slab(.62, .2, .5, .03, .03), epoxy, -3.76, .04, 2.59, u2);
    decal(.56, .44, tex(256, 200, g => { g.fillStyle = '#cfd6d3'; g.font = '600 62px "JetBrains Mono",monospace'; g.textAlign = 'center'; g.fillText('QSPI', 128, 100); g.font = '400 40px "JetBrains Mono",monospace'; g.fillText('128 Mb', 128, 152); }), -3.76, .243, 2.59, u2);
    const l = []; for (let i = 0; i < 4; i++) { const x = -3.97 + i * .14; l.push([x, .03, 2.29], [x, .03, 2.89]); } many(new T.BoxGeometry(.06, .05, .13), silver, l, u2); }
  const y1 = part('Y1 · Crystal', 'Where the timing starts', '#about');
  add(slab(.74, .06, .34, .16, .01), tin, -2.75, 0, 2.7, y1); add(slab(.66, .24, .27, .13, .06), silver, -2.75, .04, 2.7, y1);
  const c1 = part('C1 · Bulk capacitor', 'Low power design', '#about');
  { add(slab(.86, .1, .86, .08, .02), plastic, -3.6, 0, -2.6, c1);
    const p = [[0, 0], [.36, 0], [.38, .03], [.38, .1], [.355, .14], [.38, .18], [.38, .72], [.35, .76], [0, .76]].map(([x, y]) => new T.Vector2(x, y));
    add(new T.LatheGeometry(p, 40), tin, -3.6, .1, -2.6, c1);
    decal(.7, .7, tex(256, 256, g => { g.beginPath(); g.arc(128, 128, 122, 0, 7); g.clip(); g.fillStyle = '#15181b'; g.fillRect(0, 0, 256, 74); g.fillStyle = '#23272b'; g.font = '600 50px "JetBrains Mono",monospace'; g.textAlign = 'center'; g.fillText('100', 128, 146); g.fillText('25V', 128, 198); }), -3.6, .863, -2.6, c1); }

  /* passives */
  { const q = Math.PI / 4, s = [[2.72, 2.5, 0], [2.72, 2.8, 0], [-2.72, -2.5, 0], [-2.72, -2.8, 0], [2.42, -2.7, Math.PI / 2], [1.95, 1.95, -q], [-1.95, 1.95, q], [1.95, -1.95, q], [-1.95, -1.95, -q]];
    many(slab(.2, .13, .17, .015, .015), ceramic, s.filter((_, i) => i % 2).map(([x, z, r]) => [x, TOP, z, r])); many(slab(.2, .09, .17, .015, .01), epoxy, s.filter((_, i) => !(i % 2)).map(([x, z, r]) => [x, TOP, z, r]));
    many(slab(.07, .14, .18, .015, .015), tin, s.flatMap(([x, z, r]) => [-1, 1].map(k => [x + k * .13 * Math.cos(r), TOP, z - k * .13 * Math.sin(r), r]))); }

  /* LEDs and light */
  const glowTex = tex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.2, 'rgba(255,255,255,.65)'); r.addColorStop(.5, 'rgba(255,255,255,.14)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const flat = new T.PlaneGeometry(1, 1); flat.rotateX(-Math.PI / 2);
  // glows lie flat on the board: upright sprites were being sliced by it
  const glow = (c, s) => { const o = new T.Mesh(flat, new T.MeshBasicMaterial({ map: glowTex, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); o.scale.set(s, 1, s); o.renderOrder = 2; G.add(o); return o; };
  const led = (c, x) => { const m = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4, roughness: .25 }); add(slab(.34, .05, .19, .02, .01), tin, x, TOP, 2.55); add(slab(.2, .13, .17, .03, .02), m, x, TOP + .02, 2.55); const g = glow(c, 1.5); g.position.set(x, TOP + .16, 2.55); return { m, g }; };
  const pwr = led(0x20d47a, 3.35), st = led(0xff8a2a, 4);

  /* signals running along the traces */
  const pulses = [], pulseColors = [0xffd34a, 0x35d4f2, 0xff5cb0, 0xffb066];
  function newPulse(q) {
    const src = traces[Math.floor(Math.random() * traces.length)];
    q.pts = Math.random() < .5 ? src : src.slice().reverse(); q.L = [0];
    for (let i = 1; i < q.pts.length; i++) q.L.push(q.L[i - 1] + Math.hypot(q.pts[i][0] - q.pts[i - 1][0], q.pts[i][1] - q.pts[i - 1][1]));
    q.s = 0; q.v = 1.4 + Math.random() * 1.6; const c = pulseColors[Math.floor(Math.random() * 4)]; q.dots.forEach(d => d.material.color.setHex(c));
  }
  const pAt = (q, s) => { s = Math.max(0, s); let i = 1; while (i < q.L.length - 1 && q.L[i] < s) i++; const a = q.pts[i - 1], b = q.pts[i], t = (s - q.L[i - 1]) / ((q.L[i] - q.L[i - 1]) || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const place = q => q.dots.forEach((d, k) => { const [x, z] = pAt(q, q.s - k * .11); d.position.set(x, TOP + .03 + k * .001, z); });
  for (let i = 0; i < (mobile ? 9 : 16); i++) { const q = { dots: [.42, .3, .2].map(s => glow(0xffffff, s)) }; newPulse(q); q.s = Math.random() * q.L[3]; place(q); pulses.push(q); }

  /* sizing, colour */
  // the canvas is larger than its box so corners are never cropped while the board spins
  const PX = 1.36, PY = 1.2;
  let W = 0, H = 0;
  const fit = () => { W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; renderer.setSize(W * PX, H * PY, false); cam.aspect = (W * PX) / (H * PY); cam.fov = 2 * Math.atan(Math.tan((W < 520 ? 39 : 36) * Math.PI / 360) * PY) * 180 / Math.PI; cam.updateProjectionMatrix(); render(); };
  const recolor = () => { edge.color.set(css('--mask') || '#0b6e4f').multiplyScalar(.6); copper.color.set(css('--copper2') || '#c8742b'); };
  const redraw = () => { drawSilk(silk.image.getContext('2d')); silk.needsUpdate = true; mcu.userData.redraw(); recolor(); render(); };

  /* pointer: tilt, drag to spin, point at a part */
  const tip = $('#partTip'), ray = new T.Raycaster(), ptr = new T.Vector2(), v3 = new T.Vector3();
  let tx = 0, ty = 0, rx = 0, ry = 0, yaw = 0, vel = 0, drag = null, hot = null;
  let tap = null; // last touch on a part, for double tap
  if (finePointer) $('.hint', host).textContent = 'Drag to spin. Click a part to go to its section.';
  const born = performance.now() / 1000;
  const pick = e => { const r = host.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width * 2 - 1) / PX, (1 - (e.clientY - r.top) / r.height * 2) / PY); ray.setFromCamera(ptr, cam); let o = ray.intersectObjects(parts, true)[0]?.object; while (o && !o.userData.name) o = o.parent; return o || null; };
  const setHot = p => { if (p === hot) return; hot = p; host.classList.toggle('hot', !!p); tip.hidden = !p; if (p) { tip.firstElementChild.textContent = p.userData.name; tip.lastElementChild.textContent = p.userData.info; } if (reduce) render(); };
  const jump = p => { const el = $(p.userData.go); if (el) { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); history.replaceState(null, '', p.userData.go); } };
  if (finePointer) addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); if (r.bottom < 0) return; tx = Math.max(-1.4, Math.min(1.4, ((e.clientX - r.left) / r.width - .5) * 2)); ty = Math.max(-1.2, Math.min(1.2, ((e.clientY - r.top) / r.height - .5) * 2)); if (reduce) render(); }, { passive: true });
  host.addEventListener('pointerdown', e => { if (e.button) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, last: e.clientX, moved: false }; });
  host.addEventListener('pointermove', e => {
    if (drag && e.pointerId === drag.id) {
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) { drag.moved = true; try { host.setPointerCapture(drag.id); } catch (err) {} host.classList.add('grab'); setHot(null); }
      if (drag.moved) { const d = (e.clientX - drag.last) * .008; yaw += d; vel = d; if (reduce) render(); }
      drag.last = e.clientX;
    } else if (e.pointerType === 'mouse') setHot(pick(e));
  });
  host.addEventListener('pointerup', e => {
    if (drag && !drag.moved) {
      const p = pick(e);
      if (e.pointerType === 'mouse') { if (p) jump(p); }
      else {
        // touch: one tap names the part, a double tap goes to its section. The part lifts after the
        // first tap, so the second one is matched by position; a slow second tap on the part also counts.
        const twice = tap && e.timeStamp - tap.t < 450 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 40;
        const to = twice ? tap.p : p && p === hot ? p : null;
        tap = p && !to ? { p, t: e.timeStamp, x: e.clientX, y: e.clientY } : null;
        if (to) { setHot(null); jump(to); } else setHot(p);
      }
    } else tap = null;
    drag = null; host.classList.remove('grab');
  });
  host.addEventListener('pointercancel', () => { drag = null; host.classList.remove('grab'); });
  host.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !drag) setHot(null); });

  const ease = t => 1 - (1 - t) ** 4;
  function pose(t) {
    rx += (ty * .16 - rx) * .07; ry += (tx * .28 - ry) * .07;
    if (!drag) { yaw += vel; vel *= .95; if (Math.abs(vel) < .0004) { vel = 0; const home = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2; if (!hot) yaw += (home - yaw) * .012; } }
    const sc = Math.min(1, scrollY / innerHeight), idle = reduce || hot ? 0 : 1;
    G.rotation.set(-.02 + rx + sc * .25, -.42 + ry + yaw + (reduce ? 0 : Math.sin(t * .25) * .07) + sc * .6, 0);
    G.position.y = reduce ? 0 : Math.sin(t * .8) * .06 * idle;
    parts.forEach(p => { // assembly drop on load, then lift while pointed at
      const d = p.userData, a = reduce ? 1 : ease(Math.max(0, Math.min(1, (t - born - .15 - d.i * .1) / .9)));
      d.lift += ((p === hot ? .32 : 0) - d.lift) * (reduce ? 1 : .16);
      p.position.y = TOP + d.lift + (1 - a) * 3.2;
    });
    if (hot) {
      G.updateMatrixWorld(); const b = new T.Box3().setFromObject(hot); b.getCenter(v3); v3.y = b.max.y; v3.z = b.min.z; v3.project(cam);
      const w = tip.offsetWidth / 2 + 6, x = Math.max(w, Math.min(W - w, (v3.x * PX + 1) / 2 * W)), y = Math.max(tip.offsetHeight + 14, (1 - v3.y * PY) / 2 * H);
      tip.style.transform = `translate(${x}px,${y - 12}px) translate(-50%,-100%)`;
    }
  }
  function render() { if (!W) return; pose(performance.now() / 1000); renderer.render(scene, cam); }

  let onScreen = true, lost = false, raf = 0, last = performance.now();
  function tick(now) {
    const t = now / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    pose(t);
    const blink = Math.floor(t) % 2 === 0; // 1 Hz blinky
    st.m.emissiveIntensity = blink ? 1.8 : .05; st.g.visible = blink; pwr.g.material.opacity = .75 + Math.sin(t * 3) * .15;
    pulses.forEach(q => { q.s += q.v * dt; if (q.s > q.L[3]) newPulse(q); place(q); });
    renderer.render(scene, cam);
    raf = requestAnimationFrame(tick);
  }
  const start = () => { cancelAnimationFrame(raf); if (!reduce && !lost && onScreen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; start(); host.classList.remove('ready'); });
  renderer.domElement.addEventListener('webglcontextrestored', () => { lost = false; host.classList.add('ready'); start(); });
  const boardIO = new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; start(); }); boardIO.observe(host);
  document.addEventListener('visibilitychange', start);
  if (reduce) addEventListener('scroll', render, { passive: true });
  recolor();
  const boardRO = new ResizeObserver(fit); boardRO.observe(host);
  themeListeners.push(redraw);
  // canvas text needs the web font: draw again once it has arrived
  if (document.fonts) Promise.all(['600', '400'].map(w => document.fonts.load(`${w} 40px "JetBrains Mono"`))).then(redraw).catch(() => {});
  fit(); start();
}
safe('board', () => { if (window.THREE) initBoard(); else addEventListener('load', () => safe('board-late', initBoard)); });

/* ================= OSCILLOSCOPE ================= */
safe('scope', () => {
  const cv = $('#scope'), g = cv.getContext('2d'), out = $('#readout');
  const on = [true, true, true, false];
  let w = 0, h = 0, dpr = 1, running = !reduce, t0 = performance.now(), tFrozen = 0, raf = 0, onScreen = false, shown = '';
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

    const html = [
      on[0] && `<span style="color:${COL[0]}"><b>CH1</b> 1.00 kHz · 3.28 Vpp</span>`,
      on[1] && `<span style="color:${COL[1]}"><b>CH2</b> PWM duty ${Math.round(duty * 100)}%</span>`,
      on[2] && `<span style="color:${COL[2]}"><b>CH3</b> UART 115200 8N1</span>`,
      on[3] && `<span style="color:${COL[3]}"><b>CH4</b> I2C SCL 400 kHz</span>`,
      `<span>200 µs/div</span>`
    ].filter(Boolean).join('');
    if (html !== shown) out.innerHTML = shown = html;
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
  const svg = $('#seg'), unit = $('#dmmUnit'), name = $('#dmmName'), ttl = $('#dmmTitle'), cap = $('#dmmCap'), knob = $('#dmmKnob'), modesEl = $('#dmmModes'), hold = $('#dmmHold');
  // k: button label, v + u: the reading, t: what was measured, c: the detail
  const MODES = [
    { k: 'MCU families', v: '7', u: 'families', t: 'Microcontrollers and boards', c: 'STM32, nRF52, ESP32, MSP430, ATmega, LPC2148, Raspberry Pi.' },
    { k: 'Interfaces', v: '8', u: 'buses', t: 'Wired buses and radios', c: 'I2C, I2S, SPI, UART, USB, CAN, BLE, ESP-NOW.' },
    { k: 'RTOS', v: '3', u: 'kernels', t: 'Real-time kernels', c: 'FreeRTOS, ThreadX and Zephyr.' },
    { k: 'Drivers', v: '16', u: 'or more', t: 'Device drivers written', c: 'QSPI flash, FRAM, haptics, keypad, force sensor and others.' },
    { k: 'Debug tools', v: '4', u: 'tools', t: 'Bring-up and debugging', c: 'JTAG / SWD, GDB, OpenOCD, logic analyser.' },
    { k: 'Projects', v: String(PROJECTS.length + SIDE_PROJECTS.length), u: 'builds', t: 'Projects on this page', c: `${PROJECTS.length} main projects and ${SIDE_PROJECTS.length} side projects.` }
  ];
  // 7-segment geometry (digit box 40x68)
  const S = { a: 'M6 2h28l-5 6H11z', b: 'M35 4l3 4v23l-4 3-4-4V9z', c: 'M35 37l3 4v23l-3 4-5-5V41z', d: 'M6 66h28l-5-6H11z', e: 'M5 37l4 4v22l-4 4-3-4V41z', f: 'M5 4l5 5v21l-4 4-4-3V8z', g: 'M7 34l4-4h18l4 4-4 4H11z' };
  const MAP = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcfgd', '-': 'g', ' ': '' };
  const ND = 3;
  svg.innerHTML = Array.from({ length: ND }, (_, i) => `<g transform="translate(${4 + i * 52},6)">${Object.entries(S).map(([k, d]) => `<path data-s="${k}" d="${d}" class="off"/>`).join('')}<circle cx="46" cy="66" r="3.6" class="off" data-s="dp"/></g>`).join('');
  const digits = $$('g', svg);
  function show(str) {
    const chars = [], dps = [];
    for (const ch of str) { if (ch === '.') dps[chars.length - 1] = true; else chars.push(ch); }
    while (chars.length < ND) { chars.unshift(' '); dps.unshift(false); }
    digits.forEach((dg, i) => $$('[data-s]', dg).forEach(p => { const s = p.dataset.s; p.setAttribute('class', (s === 'dp' ? dps[i] : (MAP[chars[i]] || '').includes(s)) ? 'on' : 'off'); }));
  }
  const ANG = i => -100 + i * 40;
  knob.insertAdjacentHTML('beforebegin', MODES.map((_, i) => `<i class="tick" style="--a:${ANG(i)}deg"></i>`).join(''));
  const ticks = $$('.tick', knob.parentNode);
  modesEl.innerHTML = MODES.map((m, i) => `<li><button type="button" data-i="${i}" aria-pressed="false"><span>${m.k}</span><b>${m.v}<small>${m.u}</small></b></button></li>`).join('');
  let cur = -1, auto = !reduce, seen = false, timer = 0, scr = 0;
  function set(i) {
    cur = (i + MODES.length) % MODES.length; const m = MODES[cur];
    $('.pointer', knob).style.transform = `rotate(${ANG(cur)}deg)`;
    ticks.forEach((t, j) => t.classList.toggle('on', j === cur));
    $$('button', modesEl).forEach((b, j) => b.setAttribute('aria-pressed', j === cur));
    name.textContent = m.k; unit.textContent = m.u; ttl.textContent = m.t; cap.textContent = m.c;
    clearInterval(scr);
    if (reduce) { show(m.v); return; }
    let n = 0; scr = setInterval(() => { if (++n > 6) { clearInterval(scr); show(m.v); return; } show(m.v.replace(/\d/g, () => Math.floor(Math.random() * 10))); }, 50);
  }
  const mark = () => { hold.textContent = auto ? 'AUTO' : 'HOLD'; };
  const pickMode = i => { auto = false; clearInterval(timer); mark(); $('#dmmInfo').setAttribute('aria-live', 'polite'); set(i); };
  knob.addEventListener('click', () => pickMode(cur + 1));
  modesEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pickMode(+b.dataset.i); });
  set(0); mark();
  const dmmIO = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; }); dmmIO.observe(svg);
  if (auto) timer = setInterval(() => { if (!document.hidden && seen && !$('.dmm').matches(':hover')) set(cur + 1); }, 4200);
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
    `<div class="pgrp"><div class="grp">${g}</div><div class="pads" translate="no">` + list.map(p => `<div class="pin" tabindex="0" role="button" aria-pressed="false" data-i="${idx++}"><span class="leg"><i></i></span><span class="num">${numFn()}</span><span class="nm">${esc(p.nm)}</span></div>`).join('') + '</div><p class="gnote" aria-live="polite"></p></div>').join('')}</div>`;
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
      else rd.innerHTML = '<small>Pick a pin to read it</small>';
      return;
    }
    const m = hits(p);
    rd.innerHTML = `<b>${esc(p.nm)}</b><small>${esc(p.grp)}</small>` + (!p.kws.length ? '<span>Part of my everyday toolkit</span>'
      : m.length ? m.slice(0, 3).map(t => `<span>${esc(label(t))}</span>`).join('') + (m.length > 3 ? `<small>and ${m.length - 3} more</small>` : '')
      : '<span>In my toolkit, not in a listed project yet</span>');
  }
  function apply() {
    const sp = selPins(), H = new Set(selHits());
    targets().forEach(t => { t.classList.toggle('hit', sp.length > 0 && H.has(t)); });
    $('#cards').dispatchEvent(new Event('pins'));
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
  // phones: the answer appears under the group that was tapped, because the chip is off screen by then
  const note = pe => {
    $$('.gnote', el).forEach(n => { n.textContent = ''; });
    if (!pe || !sel.has(+pe.dataset.i)) return;
    const p = pins[+pe.dataset.i], m = hits(p), names = m.slice(0, 2).map(label).join('; ') + (m.length > 2 ? `; and ${m.length - 2} more` : '');
    $('.gnote', pe.closest('.pgrp')).innerHTML = `<b>${esc(p.nm)}</b> ` + (m.length ? `${esc(names)}. <a href="${m[0].classList.contains('card') ? '#projects' : '#experience'}">See ${m.length > 1 ? 'them' : 'it'}</a>`
      : p.kws.length ? 'In my toolkit, not in a listed project yet.' : 'Part of my everyday toolkit.');
  };
  const clear = () => { sel.clear(); note(null); apply(); ic.classList.remove('live'); };
  $('#pinClear').addEventListener('click', clear);
  msg.addEventListener('click', e => { if (e.target.id === 'pinClear2') clear(); });
  const enter = e => { const pe = e.target.closest('.pin'); if (!pe) return; ic.classList.add('live'); readout(pins[+pe.dataset.i]); };
  el.addEventListener('pointerover', enter);
  el.addEventListener('focusin', enter);
  el.addEventListener('pointerleave', () => { ic.classList.toggle('live', sel.size > 0); readout(null); });
  el.addEventListener('focusout', e => { if (!el.contains(e.relatedTarget)) { ic.classList.toggle('live', sel.size > 0); readout(null); } });
  const toggle = pe => { const i = +pe.dataset.i; if (sel.has(i)) sel.delete(i); else sel.add(i); apply(); note(pe); readout(pins[i]); ic.classList.toggle('live', sel.size > 0); };
  el.addEventListener('click', e => { const pe = e.target.closest('.pin'); if (pe) toggle(pe); });
  el.addEventListener('keydown', e => { const pe = e.target.closest('.pin'); if (pe && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(pe); } });
  readout(null);

  // phones: the trace fills down to a reading line as the page scrolls, lighting each group it reaches
  const phone = matchMedia('(max-width:760px),(max-width:960px) and (max-height:500px) and (orientation:landscape)'), grps = $$('.pgrp', el), VIA = 34; // VIA: trace length down to a group's ring
  let queued = false;
  const trace = () => {
    queued = false; if (!phone.matches) return;
    const y = innerHeight * .6;
    grps.map(g => g.getBoundingClientRect()).forEach((r, i) => {
      const d = y - r.top, len = i === grps.length - 1 ? VIA : r.height;
      grps[i].style.setProperty('--f', Math.max(0, Math.min(1, d / len)).toFixed(3));
      grps[i].classList.toggle('on', d >= VIA);
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(trace); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); el.addEventListener('click', queue);
  trace();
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
    if (p.img) return `<img src="${p.img}" alt="${p.name}" loading="lazy"${p.zoom ? ` style="--z:${p.zoom}"` : ''}>`;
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
    <div class="art${p.img ? (p.full ? ' full-photo' : ' has-photo') : ''}">${art(p, i)}</div>
    <div class="body"><div class="ref">${p.ref} · ${p.kind}${p.featured ? ' <span class="feat">Featured</span>' : ''}</div>
    <h3>${p.name}</h3><p>${p.text}</p>${p.more ? `<div class="more" id="more${i}"><p>${p.more}</p></div><button type="button" class="more-btn" aria-expanded="false" aria-controls="more${i}">More detail</button>` : ''}
    <ul class="tags">${p.tags.map(t => `<li>${t}</li>`).join('')}</ul>
    ${p.url ? `<a class="go" href="${p.url}" target="_blank" rel="noopener">${gh}View the code on GitHub</a>` : `<span class="go none">${p.note || 'Code not public yet'}</span>`}
    </div></article>`).join('');
  fl.innerHTML = FILTERS.map(([k, l], i) => `<button type="button" data-f="${k}" aria-pressed="${i === 0}">${l}</button>`).join('');
  fl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', fl).forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.card', wrap).forEach(c => c.classList.toggle('hide', b.dataset.f !== 'all' && !c.dataset.cat.split(' ').includes(b.dataset.f)));
    fold();
  });
  // phones start with two projects (or the ones matching the lit pins); .fold only hides cards there
  const all = $('#showAll'); let open = false;
  function fold() {
    const list = $$('.card', wrap).filter(c => !c.classList.contains('hide')), hit = list.filter(c => c.classList.contains('hit'));
    const first = hit.length ? hit : list.length > 3 ? list.slice(0, 2) : list;
    list.forEach(c => c.classList.toggle('fold', !open && !first.includes(c)));
    all.hidden = first.length === list.length; all.setAttribute('aria-expanded', open);
    all.textContent = open ? 'Show fewer projects' : `Show all ${list.length} projects`;
  }
  all.addEventListener('click', () => { open = !open; fold(); if (!open) $('#projects').scrollIntoView({ behavior: 'instant' }); });
  wrap.addEventListener('pins', () => { open = false; fold(); });
  fold();
  $('#sideCards').innerHTML = SIDE_PROJECTS.map((f, i) => `<article class="card rv">
    <div class="art placeholder-art"><svg viewBox="0 0 100 60" aria-hidden="true"><rect x="30" y="14" width="40" height="30" rx="4"/><circle cx="50" cy="29" r="8"/><path d="M38 14l4-6h16l4 6"/></svg><span>Photo coming soon</span></div>
    <div class="body"><div class="ref">S${i + 1} · Side project</div><h3>${f.name}</h3><p>${f.text}</p><ul class="tags">${f.tags.map(t => `<li>${t}</li>`).join('')}</ul></div></article>`).join('');
  // phones show one side project at a time (two when wide); the button and the line below show there are more
  const deck = $('#sideCards'), fill = $('#deckBar i');
  const deckNext = $('#deckNext');
  const deckStep = () => { const [a, b] = deck.children, step = b.offsetLeft - a.offsetLeft || deck.clientWidth; return { step, per: Math.max(1, Math.round(deck.clientWidth / step)) }; };
  const along = () => { fill.style.transform = `scaleX(${Math.min(1, (deck.scrollLeft + deck.clientWidth) / deck.scrollWidth)})`;
    const { step, per } = deckStep(), n = SIDE_PROJECTS.length, first = Math.round(deck.scrollLeft / step) + 1, last = Math.min(n, first + per - 1);
    $('#deckCount').textContent = `${per > 1 ? `${first} to ${last}` : first} of ${n}`;
    deckNext.textContent = last >= n ? 'Back to the first' : 'Scroll right for more';
    deckNext.parentElement.classList.toggle('end', last >= n);
  };
  deck.addEventListener('scroll', along, { passive: true });
  // cards wait off screen, so show them all once the row moves instead of fading each one in mid-swipe
  deck.addEventListener('scroll', () => $$('.card', deck).forEach(c => c.classList.add('in')), { passive: true, once: true });
  deckNext.addEventListener('click', () => {
    const { step, per } = deckStep();
    deck.scrollTo({ left: deckNext.parentElement.classList.contains('end') ? 0 : deck.scrollLeft + step * per, behavior: reduce ? 'instant' : 'smooth' });
  }); const deckRO = new ResizeObserver(along); deckRO.observe(deck);
  wrap.addEventListener('click', e => {
    const b = e.target.closest('.more-btn'); if (!b) return;
    const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); b.textContent = o ? 'Less detail' : 'More detail'; b.previousElementSibling.classList.toggle('open', o);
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
    return `<div class="trow"><span class="sig">${r.sig}</span><div class="lane"><button type="button" class="pulse${r.to ? '' : ' live'}" data-i="${i}" style="--c:var(${r.c});left:${pct(a)}%;width:${pct(b) - pct(a)}%" aria-label="${r.title} at ${r.org}"><span>${r.title}</span></button></div></div>`;
  }).join('');
  let ticks = ''; for (let y = 2022; y <= Math.floor(T1); y++) ticks += `<span style="left:${pct(y)}%">${y}</span>`;
  tl.innerHTML = rows + `<div class="axis">${ticks}</div>`;
  rl.innerHTML = ROLES.map((r, i) => `<article class="rcard rv${i < 2 ? ' big' : ''}" id="role${i}" style="--c:var(${r.c})" data-k="${(r.org + ' ' + r.title + ' ' + r.pts.join(' ')).toLowerCase().replace(/"/g, '')}"><div class="when">${fmt(r.from)} to ${r.to ? fmt(r.to) : 'now'}</div><h3>${r.title}</h3><div class="org">${r.org}${r.small ? ` <small>${r.small}</small>` : ''}</div>${r.before ? `<div class="before">Earlier: ${r.before}</div>` : ''}<button type="button" class="xp-btn" aria-expanded="${i === 0}" aria-controls="roleMore${i}">What I did</button><div class="xp${i === 0 ? ' open' : ''}" id="roleMore${i}"><ul>${r.pts.map(t => `<li>${t}</li>`).join('')}</ul></div></article>`).join('');
  const sel = i => { $$('.pulse', tl).forEach(p => p.classList.toggle('sel', +p.dataset.i === i)); $$('.rcard', rl).forEach((c, j) => c.classList.toggle('sel', j === i)); };
  // a label too long for its bar sits beside it, on the side with more room
  const place = () => $$('.pulse', tl).forEach(p => {
    p.classList.remove('out-l', 'out-r');
    if (p.firstElementChild.scrollWidth <= p.clientWidth) return;
    const left = p.offsetLeft, right = p.parentNode.clientWidth - left - p.offsetWidth;
    p.classList.add(left > right ? 'out-l' : 'out-r');
  });
  const laneRO = new ResizeObserver(place); laneRO.observe(tl); document.fonts?.ready.then(place);
  tl.addEventListener('click', e => { const p = e.target.closest('.pulse'); if (!p) return; const c = $('#role' + p.dataset.i); sel(+p.dataset.i); $$('.xp-btn', rl).forEach(b => expand(b, c.contains(b))); setTimeout(() => c.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }), reduce ? 0 : 400); }); // wait for it to unfold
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

/* ================= HOVER: tilt and a light that follows the pointer ================= */
safe('hover', () => {
  if (!finePointer) return;
  $$('.card, .rcard, .sheet, .edu-card, .paper, .clinks a').forEach(c => {
    const tilt = c.classList.contains('card') && !reduce;
    c.classList.add('lit-edge');
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      if (tilt) { c.style.setProperty('--rx', (.5 - y) * 6 + 'deg'); c.style.setProperty('--ry', (x - .5) * 8 + 'deg'); c.style.setProperty('--px', (.5 - x) * 14 + 'px'); c.style.setProperty('--py', (.5 - y) * 10 + 'px'); }
    });
    if (tilt) c.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(k => c.style.removeProperty(k)));
  });
});

/* ================= TOUCH: the card you are reading wakes up, and light answers a tap ================= */
safe('touch', () => {
  if (finePointer) return;
  const cards = $$('.card, .rcard, .sheet, .edu-card, .paper, .clinks a');
  const nearIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('near', e.isIntersecting)), { rootMargin: '-42% 0px -42% 0px' });
  cards.forEach(c => {
    nearIO.observe(c); c.classList.add('lit-edge'); let t;
    c.addEventListener('pointerdown', e => {
      const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
      c.classList.add('tapped'); clearTimeout(t); t = setTimeout(() => c.classList.remove('tapped'), 450);
    }, { passive: true });
  });
});

/* ================= REVEAL ON SCROLL ================= */
safe('reveal', () => {
  if (reduce || !('IntersectionObserver' in window)) { $$('.rv').forEach(e => e.classList.remove('rv')); return; }
  $$('.sheet, .pinout, .timing, .edu-card, .paper, .clinks, .term, .bench-grid > *, .sec-title').forEach(e => e.classList.add('rv'));
  // drop the classes afterwards so they cannot override an element's own hover transitions
  const revealIO = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const t = e.target; t.classList.add('in'); revealIO.unobserve(t); setTimeout(() => t.classList.remove('rv', 'in'), 800); }), { rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(e => revealIO.observe(e));
});

/* Sections above are filled in by script, so a link like /#projects has to be found again */
if (location.hash.length > 1) { const el = document.getElementById(location.hash.slice(1)); if (el) addEventListener('load', () => el.scrollIntoView({ behavior: 'instant' })); }
}

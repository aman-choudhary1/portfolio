/*
 * What lies under the liquid, painted with Canvas 2D and uploaded as a texture.
 *  - a dim terminal of Aman's own code, scrolling slowly
 *  - when the face is awake, an engraved skull centred under it, its jaw dropping with the voice
 */

const CODE = [
  "$ ssh aman@iit-bhilai",
  "const app = express();",
  "app.use(helmet());",
  "app.get('/api/schools', auth('admin'), async (req, res) => {",
  "  const { rows } = await pool.query(",
  "    'SELECT district, COUNT(*) FROM schools GROUP BY district'",
  "  );",
  "  res.json(rows);",
  "});",
  "",
  "CREATE INDEX idx_books_school ON deliveries (school_id);",
  "EXPLAIN ANALYZE SELECT * FROM deliveries WHERE status = 'pending';",
  "-- 50,214 schools · 2.1 Cr books tracked",
  "",
  "export default function Dashboard({ district }) {",
  "  const { data } = useQuery(['vsk', district], fetchStats);",
  "  return <Chart data={data} />;",
  "}",
  "",
  "> npm run build",
  "  ✓ 1,482 modules transformed.",
  "  ✓ built in 4.21s",
  "",
  "model = pipeline('text-generation', model='llama')",
  "res = model('summarise attendance trends for Durg')",
  "",
  "git commit -m 'feat: role-based access for district officers'",
  "git push origin main",
  "",
  "// hello. you found the floor.",
];

/* the skull, drawn in its own units: u across (-1..1), v down (-1..1).
   Old ivory under one cold light: engraved contour lines, deep angled sockets with a faint
   light far inside them, a chrome rim where the light catches the edge. `jaw` 0..1 drops the mandible. */
const rand = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };

const drawSkull = (g, cx, cy, R, alpha, jaw, t = 0) => {
  if (alpha <= 0.01) return;
  g.save();
  g.translate(cx, cy);
  g.scale(R, R);
  g.globalAlpha = alpha;
  g.lineJoin = "round";
  g.lineCap = "round";

  const cranium = (s = 1) => {
    g.beginPath();
    g.moveTo(0, -1 * s);
    g.bezierCurveTo(0.58 * s, -1 * s, 0.82 * s, -0.62 * s, 0.8 * s, -0.2 * s);
    g.bezierCurveTo(0.79 * s, -0.02, 0.76 * s, 0.08, 0.7 * s, 0.14);      // temple
    g.bezierCurveTo(0.74 * s, 0.24, 0.66 * s, 0.34, 0.5 * s, 0.38);       // flared cheekbone
    g.bezierCurveTo(0.42 * s, 0.4, 0.36 * s, 0.4, 0.32 * s, 0.42);
    g.lineTo(-0.32 * s, 0.42);
    g.bezierCurveTo(-0.36 * s, 0.4, -0.42 * s, 0.4, -0.5 * s, 0.38);
    g.bezierCurveTo(-0.66 * s, 0.34, -0.74 * s, 0.24, -0.7 * s, 0.14);
    g.bezierCurveTo(-0.76 * s, 0.08, -0.79 * s, -0.02, -0.8 * s, -0.2 * s);
    g.bezierCurveTo(-0.82 * s, -0.62 * s, -0.58 * s, -1 * s, 0, -1 * s);
  };

  // soft cold halo behind the bone
  const halo = g.createRadialGradient(0, -0.2, 0.3, 0, -0.1, 1.5);
  halo.addColorStop(0, "rgba(200,215,235,0.10)");
  halo.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = halo;
  g.fillRect(-1.6, -1.7, 3.2, 3.4);

  // bone
  const bone = g.createRadialGradient(-0.22, -0.6, 0.04, 0, -0.2, 1.08);
  bone.addColorStop(0, "#efeadf");
  bone.addColorStop(0.35, "#bdb6a8");
  bone.addColorStop(0.7, "#5e5a53");
  bone.addColorStop(1, "#151413");
  g.fillStyle = bone;
  cranium();
  g.fill();

  // engraving: contour lines that follow the skull's shape, clipped inside it
  g.save();
  cranium();
  g.clip();
  /* (no contour rings: they read as wood grain) */
  // bone grain
  for (let i = 0; i < 260; i++) {
    const x = (rand(i) - 0.5) * 1.6, y = -1 + rand(i + 99) * 1.4;
    g.fillStyle = `rgba(${rand(i + 7) > 0.5 ? "255,250,240" : "15,14,12"},${0.05 + rand(i + 3) * 0.07})`;
    g.fillRect(x, y, 0.008, 0.008);
  }
  // temple hollows
  for (const s of [-1, 1]) {
    const tg = g.createRadialGradient(s * 0.74, -0.05, 0.02, s * 0.74, -0.05, 0.32);
    tg.addColorStop(0, "rgba(0,0,0,0.7)");
    tg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = tg;
    g.fillRect(s * 0.74 - 0.35, -0.4, 0.7, 0.7);
  }
  g.restore();

  // chrome rim light along the top-left edge
  g.save();
  g.shadowColor = "rgba(220,235,255,0.8)";
  g.shadowBlur = 10;
  const rim = g.createLinearGradient(-0.8, -1, 0.6, 0.4);
  rim.addColorStop(0, "rgba(255,255,255,0.9)");
  rim.addColorStop(0.5, "rgba(255,255,255,0.15)");
  rim.addColorStop(1, "rgba(255,255,255,0)");
  g.strokeStyle = rim;
  g.lineWidth = 0.014;
  cranium();
  g.stroke();
  g.restore();

  // eye sockets: angled, flatter under the brow, rounder below
  const lightUp = 0.25 + jaw * 0.75;
  for (const s of [-1, 1]) {
    g.save();
    g.translate(s * 0.29, -0.07);
    g.rotate(s * 0.08);
    g.beginPath();
    g.moveTo(-0.17, -0.12);
    g.bezierCurveTo(-0.08, -0.17, 0.1, -0.16, 0.18, -0.1);
    g.bezierCurveTo(0.22, 0.03, 0.15, 0.2, 0.01, 0.21);
    g.bezierCurveTo(-0.14, 0.21, -0.22, 0.06, -0.17, -0.12);
    const eg = g.createRadialGradient(0, 0.02, 0.01, 0, 0.02, 0.26);
    eg.addColorStop(0, "#000");
    eg.addColorStop(0.75, "#030303");
    eg.addColorStop(1, "#2a2724");
    g.fillStyle = eg;
    g.fill();
    // brow shadow cast into the socket
    g.strokeStyle = "rgba(255,248,235,0.3)";
    g.lineWidth = 0.012;
    g.beginPath();
    g.moveTo(-0.2, -0.12);
    g.bezierCurveTo(-0.1, -0.17, 0.1, -0.17, 0.2, -0.12);
    g.stroke();
    // a faint cold light deep inside, brighter while it speaks
    const pl = g.createRadialGradient(0, 0.03, 0, 0, 0.03, 0.08);
    pl.addColorStop(0, `rgba(225,238,255,${0.55 * lightUp})`);
    pl.addColorStop(1, "rgba(225,238,255,0)");
    g.fillStyle = pl;
    g.beginPath();
    g.arc(0, 0.03, 0.08, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  // cheekbone highlights
  for (const s of [-1, 1]) {
    const cg = g.createRadialGradient(s * 0.5, 0.22, 0.01, s * 0.5, 0.22, 0.17);
    cg.addColorStop(0, "rgba(245,240,228,0.4)");
    cg.addColorStop(1, "rgba(245,240,228,0)");
    g.fillStyle = cg;
    g.fillRect(s * 0.5 - 0.2, 0.04, 0.4, 0.36);
  }

  // nasal aperture: pear-shaped, with a septum
  g.fillStyle = "#020202";
  g.beginPath();
  g.moveTo(0, 0.07);
  g.bezierCurveTo(-0.05, 0.1, -0.1, 0.2, -0.065, 0.27);
  g.quadraticCurveTo(-0.03, 0.3, 0, 0.26);
  g.quadraticCurveTo(0.03, 0.3, 0.065, 0.27);
  g.bezierCurveTo(0.1, 0.2, 0.05, 0.1, 0, 0.07);
  g.fill();
  g.strokeStyle = "rgba(200,192,178,0.55)";
  g.lineWidth = 0.008;
  g.beginPath();
  g.moveTo(0, 0.13);
  g.lineTo(0, 0.25);
  g.stroke();

  const teeth = (y0, w0, h0, lower) => {
    const n = 10;
    for (let i = 0; i < n; i++) {
      const tt = (i + 0.5) / n - 0.5;
      const k = 1 - Math.abs(tt) * 1.15;
      const x = Math.sin(tt * 2.5) * 0.3;
      const w = w0 * (0.55 + 0.45 * k), hgt = h0 * (0.6 + 0.4 * k);
      const shade = 0.5 + 0.5 * k;
      const tg = g.createLinearGradient(0, y0, 0, y0 + hgt);
      tg.addColorStop(lower ? 1 : 0, `rgba(${Math.round(236 * shade)},${Math.round(230 * shade)},${Math.round(214 * shade)},1)`);
      tg.addColorStop(lower ? 0 : 1, `rgba(${Math.round(120 * shade)},${Math.round(112 * shade)},${Math.round(98 * shade)},1)`);
      g.fillStyle = tg;
      g.beginPath();
      g.roundRect(x - w / 2, y0, w * 0.86, hgt, lower ? [0.008, 0.008, 0.016, 0.016] : [0.016, 0.016, 0.008, 0.008]);
      g.fill();
    }
  };
  // shadow under the maxilla, then the upper teeth
  g.fillStyle = "rgba(0,0,0,0.65)";
  g.beginPath();
  g.ellipse(0, 0.41, 0.31, 0.05, 0, 0, Math.PI * 2);
  g.fill();
  teeth(0.37, 0.066, 0.08, false);

  // mandible drops with the voice
  const drop = 0.02 + jaw * 0.17;
  g.save();
  g.translate(0, drop);
  g.fillStyle = "rgba(0,0,0,0.9)";
  g.fillRect(-0.3, 0.44 - drop, 0.6, drop + 0.02);
  const jg = g.createLinearGradient(0, 0.4, 0, 0.88);
  jg.addColorStop(0, "#a49d90");
  jg.addColorStop(0.55, "#4a4741");
  jg.addColorStop(1, "#121110");
  g.fillStyle = jg;
  g.beginPath();
  g.moveTo(-0.5, 0.3);
  g.bezierCurveTo(-0.5, 0.58, -0.38, 0.76, -0.14, 0.84);   // jaw angle to chin
  g.quadraticCurveTo(0, 0.88, 0.14, 0.84);
  g.bezierCurveTo(0.38, 0.76, 0.5, 0.58, 0.5, 0.3);
  g.lineTo(0.4, 0.36);
  g.bezierCurveTo(0.34, 0.54, -0.34, 0.54, -0.4, 0.36);
  g.closePath();
  g.fill();
  g.strokeStyle = "rgba(255,255,255,0.25)";
  g.lineWidth = 0.008;
  g.stroke();
  teeth(0.44, 0.062, 0.07, true);
  g.restore();

  // sutures
  g.strokeStyle = "rgba(25,22,19,0.3)";
  g.lineWidth = 0.008;
  g.beginPath();
  g.moveTo(-0.62, -0.58);
  for (let i = 1; i <= 22; i++) {
    const x = -0.62 + (1.24 * i) / 22;
    g.lineTo(x, -0.68 + (i % 2 ? 0.018 : -0.018) - Math.cos((x * Math.PI) / 1.24) * 0.07);
  }
  g.moveTo(0, -1);
  for (let i = 1; i <= 10; i++) g.lineTo(i % 2 ? 0.015 : -0.015, -1 + (0.3 * i) / 10);
  g.stroke();
  g.restore();
};

export const createLiquidFloor = () => {
  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d");
  let W = 1024, H = 576, scroll = 0;

  const resize = (aspect) => {
    W = 1024;
    H = Math.round(W / Math.max(aspect, 0.3));
    canvas.width = W;
    canvas.height = H;
  };
  resize(16 / 9);

  /* face: centre in uv (y up), radius in screen-height units; skull 0..1; jaw 0..1 */
  const paint = (t, face) => {
    g.globalAlpha = 1;
    g.fillStyle = "#040506";
    g.fillRect(0, 0, W, H);

    // faint grid on the glass
    g.strokeStyle = "rgba(255,255,255,0.035)";
    g.lineWidth = 1;
    g.beginPath();
    for (let x = 0; x < W; x += 32) { g.moveTo(x, 0); g.lineTo(x, H); }
    for (let y = 0; y < H; y += 32) { g.moveTo(0, y); g.lineTo(W, y); }
    g.stroke();

    // the terminal: two columns of code drifting upward
    const fs = Math.max(10, Math.round(H / 56));
    const lh = fs * 1.5;
    g.font = `${fs}px "JetBrains Mono", ui-monospace, monospace`;
    g.textBaseline = "top";
    scroll = (t * 14) % (CODE.length * lh);
    const cols = W > 700 ? 2 : 1;
    for (let c = 0; c < cols; c++) {
      const x0 = 28 + c * (W / cols);
      const off = c * lh * 11;
      for (let k = -1; k < H / lh + 1; k++) {
        const row = Math.floor((k * lh + scroll + off) / lh);
        const line = CODE[((row % CODE.length) + CODE.length) % CODE.length];
        const y = k * lh - ((scroll + off) % lh);
        const flick = 0.5 + 0.5 * Math.sin(row * 12.9 + t * 0.7);
        g.fillStyle = line.startsWith("//") || line.startsWith("--") || line.startsWith("  ✓")
          ? `rgba(120,255,190,${0.6 + 0.3 * flick})`
          : `rgba(210,220,235,${0.45 + 0.35 * flick})`;
        g.shadowColor = "rgba(140,200,255,0.5)";
        g.shadowBlur = 6;
        g.fillText(line, x0, y);
        g.shadowBlur = 0;
      }
    }
    // blinking cursor
    if (Math.floor(t * 2) % 2 === 0) {
      g.fillStyle = "rgba(120,255,190,0.6)";
      g.fillRect(28, H - lh * 2, fs * 0.6, fs);
    }

    // the skull, centred under the face
    if (face.skull > 0.01) {
      const cx = face.x * W, cy = (1 - face.y) * H;
      const R = face.r * H;
      g.globalAlpha = 0.6 * face.skull;
      const glow = g.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.6);
      glow.addColorStop(0, "rgba(255,255,255,0.08)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = glow;
      g.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4);
      drawSkull(g, cx, cy, R, face.skull, face.jaw, t);
      g.globalAlpha = 1;
    }
    return canvas;
  };

  return { canvas, resize, paint };
};

/*
 * Heavily damped heightfield for the liquid pool, simulated on the CPU in screen space.
 *   h = fluid thickness (1 = resting pool, 0 = bare floor)
 *   v = vertical velocity (gives the surface a little jiggle when it slumps back)
 *   a = agitation: builds where the pointer scrubs; agitated fluid is thinner and slower to return
 * The pointer only ever pushes fluid down and aside, piling it into a rim around the cursor.
 * When the pointer leaves, neighbours flow back in and the pool heals.
 */
export const createLiquidSim = (cols = 192) => {
  let W = cols, H = 108;
  let h, v, a, tmp, bytes, floats;

  const alloc = (aspect) => {
    W = cols;
    H = Math.max(24, Math.round(cols / Math.max(aspect, 0.3)));
    h = new Float32Array(W * H).fill(1);
    v = new Float32Array(W * H);
    a = new Float32Array(W * H);
    tmp = new Float32Array(W * H);
    bytes = new Uint8Array(W * H * 4);
    floats = new Float32Array(W * H * 4);
  };
  alloc(16 / 9);

  /* pointer push. px, py in uv (0..1, y up); speed in screen-heights/sec */
  const push = (px, py, speed, aspect, dt, boost = 1) => {
    const rUV = (0.13 + Math.min(speed, 3) * 0.025) * boost; // radius in screen-height units
    const cx = px * W, cy = py * H;
    const rx = (rUV / aspect) * W, ry = rUV * H;
    const ring = 1.9;
    const x0 = Math.max(0, Math.floor(cx - rx * ring)), x1 = Math.min(W - 1, Math.ceil(cx + rx * ring));
    const y0 = Math.max(0, Math.floor(cy - ry * ring)), y1 = Math.min(H - 1, Math.ceil(cy + ry * ring));

    let removed = 0, ringW = 0;
    const strength = Math.min(1, (4.5 + speed * 7) * dt);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d = Math.sqrt(dx * dx + dy * dy);
        const i = y * W + x;
        if (d < 1) {
          /* Wear-through: a single pass only dents the fluid. Every pass over the same spot builds
             agitation, and the more agitated the fluid, the deeper the finger can push it,
             until a well-scrubbed spot is cleared right down to the floor. */
          const d2 = d * d; const fall = 1 - d2 * d2; // flat core, soft edge
          a[i] = Math.min(1, a[i] + (0.1 + speed * 0.32) * dt * fall);
          const wear = a[i];
          const floorLevel = 0.62 * Math.pow(1 - wear, 1.6); // how far down the finger can push here
          if (h[i] > floorLevel) {
            const take = (h[i] - floorLevel) * Math.min(1, strength * fall);
            h[i] -= take;
            removed += take;
          }
        } else if (d < ring) {
          const t = (d - 1) / (ring - 1);
          ringW += Math.sin(t * Math.PI);
        }
      }
    }
    if (ringW <= 0) return;
    /* the pushed fluid piles up into a rim just outside the cursor */
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d >= 1 && d < ring) {
          const i = y * W + x;
          const add = (removed * Math.sin(((d - 1) / (ring - 1)) * Math.PI)) / ringW;
          h[i] += add;
          v[i] += add * 0.6;
        }
      }
    }
  };

  const step = (dt) => {
    const k = Math.min(dt * 60, 2); // normalise to 60fps steps
    /* flow: each cell relaxes toward its neighbours (fluid runs back in from the sides) */
    for (let y = 0; y < H; y++) {
      const ym = y > 0 ? y - 1 : y, yp = y < H - 1 ? y + 1 : y;
      for (let x = 0; x < W; x++) {
        const xm = x > 0 ? x - 1 : x, xp = x < W - 1 ? x + 1 : x;
        const i = y * W + x;
        const avg = (h[y * W + xm] + h[y * W + xp] + h[ym * W + x] + h[yp * W + x]) * 0.25;
        const lap = avg - h[i];
        /* agitated (freshly scrubbed) fluid is slow to flow back */
        const mobility = 0.034 * (1 - 0.85 * a[i]);
        v[i] = (v[i] + lap * 0.2 * k) * Math.pow(0.8, k);
        tmp[i] = h[i] + lap * mobility * k + v[i] * 0.4 * k;
      }
    }
    for (let i = 0; i < W * H; i++) {
      /* the pool slowly levels back to rest; agitation drains away */
      let hi = tmp[i] + (1 - tmp[i]) * 0.0025 * (1 - 0.8 * a[i]) * k;
      h[i] = hi < 0 ? 0 : hi > 2.5 ? 2.5 : hi;
      /* wear fades slowly, so repeated passes over the same spot add up */
      a[i] *= Math.pow(0.9965, k);
    }
  };

  /* pack into RGBA bytes for the GPU: R = thickness (0..2), G = agitation */
  const pack = () => {
    for (let i = 0, j = 0; i < W * H; i++, j += 4) {
      bytes[j] = Math.min(255, h[i] * 127.5);
      bytes[j + 1] = a[i] * 255;
      bytes[j + 2] = 0;
      bytes[j + 3] = 255;
    }
    return bytes;
  };

  /* full-precision version for GPUs with float textures: R = thickness, G = agitation */
  const packFloat = () => {
    for (let i = 0, j = 0; i < W * H; i++, j += 4) {
      floats[j] = h[i];
      floats[j + 1] = a[i];
      floats[j + 3] = 1;
    }
    return floats;
  };

  return {
    resize: alloc,
    push,
    step,
    pack,
    packFloat,
    get width() { return W; },    get height() { return H; },
  };
};

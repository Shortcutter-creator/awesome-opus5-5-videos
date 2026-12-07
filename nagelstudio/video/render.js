// Rendert scene.html Frame für Frame und kodiert MP4s (benötigt: playwright, ffmpeg)
// Aufruf: node render.js 1920 1080 ../assets/lack-hero-1920x1080
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
(async () => {
  const [w, h, out] = [+process.argv[2], +process.argv[3], process.argv[4]];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 400, height: 300 } });
  await page.goto('file://' + path.join(__dirname, 'scene.html') + `?w=${w}&h=${h}`);
  const { FRAMES, FPS } = await page.evaluate(() => ({ FRAMES: window.FRAMES, FPS: window.FPS }));
  // Dichte Keyframes (alle 3 Frames) -> flüssiges Scrubben beim Scrollen
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-g', '3', '-bf', '0',
    '-movflags', '+faststart', '-an', out + '.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < FRAMES; i++) {
    const d = await page.evaluate(i => { window.renderFrame(i); return document.getElementById('c').toDataURL('image/png'); }, i);
    const buf = Buffer.from(d.split(',')[1], 'base64');
    if (i === 0) require('fs').writeFileSync(out + '-poster.png', buf);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 40 === 0) console.log(`${w}x${h}: ${i}/${FRAMES}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
})();

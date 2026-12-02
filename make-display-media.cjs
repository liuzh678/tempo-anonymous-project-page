// Regenerate delivery copies from the unmodified research assets (requires FFmpeg).
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { mkdir, stat } = require('node:fs/promises');
const path = require('node:path');
const execute = promisify(execFile);
const assets = path.join(__dirname, 'assets');
const display = path.join(assets, 'display');
const jobs = [];
const clipNames = ['task1-flower-rl', 'task1-tempo', 'task2-flower-rl', 'task2-tempo', 'sim-flower-failure', 'sim-tempo-success'];
function queue(src, dst, flags) {
  jobs.push(async () => {
    const out = path.join(display, dst);
    await execute('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', '-i', path.join(assets, src), ...flags, out], {maxBuffer: 1 << 20});
    console.log(dst, (await stat(out)).size);
  });
}
function still(src, dst, width, lossless, quality = 91) {
  queue(src, dst, ['-vf', 'scale='+width+':-1:flags=lanczos', '-frames:v','1','-c:v','libwebp',
    ...(lossless ? ['-lossless','1','-pix_fmt','bgra'] : ['-q:v',String(quality),'-pix_fmt','yuva420p']), '-compression_level','6']);
}
still('overview.png', 'overview-1200.webp', 1200, false, 89);
for (const width of [1080, 2160]) still('framework_overview.png', 'framework-'+width+'.webp', width, true);
for (const [src, stem] of [['realworld_comparison.png','block'], ['realworld_task2_comparison.png','car']]) {
  for(const width of [880,1760]) still(src, stem+'-'+width+'.webp', width, false);
}
for (const name of clipNames) {
  const sim = name.startsWith('sim-');
  queue(name+(sim?'-poster':'')+'.jpg', name+'.jpg', ['-vf','scale=480:-2:flags=lanczos','-frames:v','1','-q:v','5']);
  queue(name+'.mp4', name+'.mp4', ['-map','0:v:0','-map','0:a?','-vf','scale='+(sim?'640':'768')+':-2:flags=lanczos',
    '-c:v','libx264','-threads','3','-preset','slow','-crf','26','-maxrate',sim?'500k':'650k','-bufsize',sim?'500k':'650k',
    '-g','60','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart','-map_metadata','-1','-map_chapters','-1']);
}
(async()=>{ await mkdir(display,{recursive:true}); let i=0;
  await Promise.all([0,1,2].map(async()=>{while(i<jobs.length) await jobs[i++]();}));
})().catch(error=>{ console.error(error.message); process.exitCode=1; });

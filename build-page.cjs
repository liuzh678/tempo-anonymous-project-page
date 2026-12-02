// Build a self-contained page header so slow connections need fewer requests.
// Edit index.template.html and the CSS/JS source files, then run this script.
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

function replaceOnce(text, target, replacement) {
  if (!text.includes(target) || text.indexOf(target) !== text.lastIndexOf(target)) {
    throw new Error(`Expected exactly one occurrence of ${target}`);
  }
  return text.replace(target, () => replacement);
}

let html = read('index.template.html');
for (const [file, tag] of [
  ['styles.css', '<link rel="stylesheet" href="styles.css">'],
  ['design.css', '<link rel="stylesheet" href="design.css">'],
  ['refined.css', '<link rel="stylesheet" href="refined.css?v=20261130">'],
]) {
  const css = read(file);
  if (/<\/style/i.test(css)) throw new Error(`Unsafe closing tag in ${file}`);
  html = replaceOnce(html, tag, `<style data-source="${file}">\n${css}\n</style>`);
}
for (const [file, tag] of [
  ['script.js', '<script src="script.js?v=20261130"></script>'],
  ['auto-play.js', '<script src="auto-play.js?v=20261202" defer></script>'],
]) {
  const js = read(file);
  if (/<\/script/i.test(js)) throw new Error(`Unsafe closing tag in ${file}`);
  html = replaceOnce(html, tag, `<script data-source="${file}">\n${js}\n</script>`);
}
html = replaceOnce(html, '<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Generated from index.template.html by build-page.cjs. -->');
fs.writeFileSync(path.join(root, 'index.html'), html, 'utf8');
console.log('Built index.html with inline CSS and JavaScript.');

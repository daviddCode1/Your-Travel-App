// Same build as mkvercel.mjs, but for the planner copy: site-plan -> vercel-plan/public. The live site's files are not touched.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { minify } from './prep/node_modules/terser/main.js';
const sha = s => crypto.createHash('sha1').update(s).digest('hex');
const VA = "<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script><script defer src='/_vercel/insights/script.js'></script>";
function page(f) {
  let html = fs.readFileSync('site-plan/' + f, 'utf8');
  html = html.replace(/<meta name="claude:search"[^>]*>\n/, '');
  html = html.replace(/\n\s*/g, m => ' ').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ');
  html = html.replace(/="([^"]*)"/g, (m, v) => { if (v.includes("'")) throw new Error('apostrophe in attr ' + v); return "='" + v + "'"; });
  html = html.trim();
  if (html.split('</head>').length !== 2) throw new Error('head');
  return html.replace('</head>', VA + '</head>');
}
const js = async f => (await minify(fs.readFileSync('site-plan/' + f, 'utf8'), { compress: true, mangle: true, format: { quote_style: 1, ascii_only: false } })).code;
const out = [['index.html', page('index.html')], ['plan.html', page('plan.html')]];
for (const f of ['app.js', 'engine.js', 'i18n.js', 'plan-words.js', 'plan-data.js', 'plan.js']) out.push([f, await js(f)]);
const exp = {};
for (const [n, t] of out) {
  const bad = [...t].filter(c => c === '"' || c === '\\' || c === '\n').length;
  console.log(n, 'len', Buffer.byteLength(t), 'quotes/backslashes/newlines', bad, 'sha', sha(t));
  fs.writeFileSync('vercel-plan/public/' + n, t); exp[n] = sha(t);
}
let b = fs.readFileSync('vercel-plan/build.mjs', 'utf8');
b = b.replace(/const EXPECT = \{[^}]*\};/, 'const EXPECT = ' + JSON.stringify(exp).replace(/"/g, "'") + ';');
fs.writeFileSync('vercel-plan/build.mjs', b);

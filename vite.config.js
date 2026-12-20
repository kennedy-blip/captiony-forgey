import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

function offlineShell(){
  return {name:'offline-shell',apply:'build',async closeBundle(){
    const files=await readdir('dist/assets');
    const assets=files.filter(name=>/\.(js|css)$/.test(name)).map(name=>`/assets/${name}`);
    const index=await readFile('dist/index.html');
    const version=createHash('sha256').update(index).update(assets.join('\n')).digest('hex').slice(0,12);
    const sw=`const CACHE=${JSON.stringify('caption-forge-shell-v1-'+version)};\nconst SHELL=${JSON.stringify(['/index.html',...assets])};\nself.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL))));\nself.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('caption-forge-shell-v1-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));\nself.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin)return;if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).catch(()=>caches.match('/index.html')));return}if(SHELL.includes(url.pathname))event.respondWith(caches.match(url.pathname).then(response=>response||fetch(event.request)));});\n`;
    await writeFile(join('dist','sw.js'),sw);
  }};
}
export default defineConfig({ plugins: [vue(),offlineShell()], server: {host:'0.0.0.0', allowedHosts:true} });

// SPDX-License-Identifier: MIT
// Independent artifact checks, not a substitute for make.fun's sealed judge.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, lstatSync, statSync } from 'node:fs';
import { resolve, join, extname, dirname, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { buildDossier } from '../vendor/makefun-game.ts';
const root=resolve(process.argv[2]||'output'),game=join(root,'game');
const files=[];let entries=0,bytes=0;
function walk(dir){for(const name of readdirSync(dir)){const path=join(dir,name),st=lstatSync(path);assert.ok(!st.isSymbolicLink(),'no symlinks');entries++;assert.ok(Buffer.byteLength(relative(game,path))<=1000);if(st.isDirectory())walk(path);else{assert.ok(st.isFile());files.push(path);bytes+=st.size;}}}
walk(game);assert.ok(entries+1<=993);assert.ok(bytes<=50331648);assert.ok(statSync(join(game,'index.html')).size<=1048576);
let references=0,scripts=0;
function localReference(specifier,parent){
  if(specifier.startsWith('data:')||specifier.startsWith('#'))return;
  assert.ok(!/^(?:[a-z]+:|\/\/|\/)/i.test(specifier),'no external reference: '+specifier);
  const target=resolve(dirname(parent),decodeURIComponent(specifier.split(/[?#]/)[0]));
  assert.ok(target.startsWith(game+'/'),'reference stays inside game: '+specifier);assert.ok(statSync(target).isFile());references++;
}
for(const path of files){
  const ext=extname(path),source=['.js','.mjs','.html','.css'].includes(ext)?readFileSync(path,'utf8'):'';
  if(ext==='.html')for(const m of source.matchAll(/<(?:script|link|img|audio|source|video|iframe)\b[^>]*\b(?:src|href)=["']([^"']+)["']/gi))localReference(m[1],path);
  if(ext==='.js'||ext==='.mjs'){
    execFileSync(process.execPath,['--check',path],{stdio:'pipe'});scripts++;
    for(const m of source.matchAll(/(?:from\s*|import\s*\(\s*|import\s*)["']([^"']+)["']/g))localReference(m[1],path);
  }
  if(ext==='.css')for(const m of source.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g))localReference(m[1],path);
}
const shots=readdirSync(join(root,'screenshots')).filter(n=>!n.startsWith('.')).sort();assert.ok(shots.length>=3&&shots.length<=4);
function jpegDimensions(data){
  assert.equal(data.readUInt16BE(0),0xffd8);assert.equal(data.readUInt16BE(data.length-2),0xffd9);let p=2;
  while(p<data.length){assert.equal(data[p++],255);while(data[p]===255)p++;const marker=data[p++];if(marker===0xda)break;const length=data.readUInt16BE(p);if([0xc0,0xc1,0xc2].includes(marker))return{width:data.readUInt16BE(p+5),height:data.readUInt16BE(p+3)};p+=length;}
  throw Error('JPEG has no dimensions');
}
const images=[];
for(const name of shots){assert.match(name,/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/);const path=join(root,'screenshots',name),st=lstatSync(path);assert.ok(st.isFile()&&!st.isSymbolicLink());assert.ok(st.size<=262144);const dimensions=jpegDimensions(readFileSync(path));assert.ok(Math.max(dimensions.width,dimensions.height)<=1280);assert.ok(Math.min(dimensions.width,dimensions.height)>=480);images.push({name,bytes:st.size,...dimensions});}
const dossier=readFileSync(join(root,'dossier.json'));assert.ok(dossier.length<=1572864);
const rebuilt=Buffer.from(buildDossier(root,{text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000}));assert.deepEqual(dossier,rebuilt,'dossier exactly matches official library');
console.log(JSON.stringify({status:'PASS',gameFiles:files.length,gameEntries:entries+1,gameBytes:bytes,scriptsParsed:scripts,localReferences:references,dossierBytes:dossier.length,images},null,2));

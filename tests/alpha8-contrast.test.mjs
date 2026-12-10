import test from 'node:test';
import assert from 'node:assert/strict';
function luminance(hex){const rgb=hex.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;}
for(const [fg,bg] of [['455b50','ffffff'],['435b4e','eaf2ed'],['174b36','dcefe2'],['ffffff','104d38'],['286348','ffffff']])test(`Alpha 8 contrast ${fg}/${bg}`,()=>{const a=luminance(fg),b=luminance(bg);assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5);});

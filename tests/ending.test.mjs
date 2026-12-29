import test from 'node:test';
import assert from 'node:assert/strict';
import { createPortrait } from '../src/effects/Portrait.ts';
import { pages } from '../src/story/pages.ts';

test('the star mesh stays alive beyond the old 20-second cutoff', t => {
  const previous = globalThis.document;
  t.after(() => {
    if (previous) globalThis.document = previous;
    else delete globalThis.document;
  });
  globalThis.document = {createElement:()=>({getContext:()=>({
    drawImage(){}, getImageData:()=>({data:new Uint8Array(400).fill(200)})
  })})};
  const image = {naturalWidth:10,naturalHeight:10,style:{}};
  const portrait = createPortrait(image,100);
  for (const time of [0,17,20,22,180,3600]) {
    portrait.seek(time);
    assert.equal(image.style.opacity,'0');
    assert.equal(portrait.mesh.visible,true);
    assert.equal(portrait.mesh.material.uniforms.seconds.value,time);
  }
  portrait.dispose();
});
test('six personal pages close with the signature',()=>{
  assert.equal(pages.length,6);
  assert.match(pages.at(-1)[1],/Always yours, Tutuu/);
  for(const [,copy] of pages) assert.match(copy,/\p{Extended_Pictographic}/u);
});

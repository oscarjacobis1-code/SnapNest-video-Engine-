import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {customProject} from './custom-project.mjs';

const fixture=()=>JSON.parse(readFileSync(new URL('../projects/moon-phases/project.json',import.meta.url)));
test('custom project preserves brand, sources and exact scene timings when style or quality changes',()=>{
  const input=fixture();
  const draft=customProject(input,'preview','editorial');
  const final=customProject(input);
  assert.deepEqual(draft.brand,final.brand);
  assert.deepEqual(draft.sources,final.sources);
  assert.deepEqual(draft.profile,{width:720,height:1280,fps:24});
  assert.deepEqual(final.profile,{width:1080,height:1920,fps:30});
  assert.equal(draft.style,'editorial');
  assert.equal(final.style,'premium');
  assert.deepEqual(draft.scenes.map(s=>s.frames),[144,144,144]);
  assert.deepEqual(final.scenes.map(s=>s.frames),[180,180,180]);
});
test('custom project rejects unavailable visuals, unknown sources and escaping asset paths',()=>{
  const input=fixture();
  assert.throws(()=>customProject(input,'preview','kinetic'),/editorial or premium/);
  assert.throws(()=>customProject({...input,scenes:[{...input.scenes[0],image:'../moon.jpg'}]}),/relative image/);
  assert.throws(()=>customProject({...input,scenes:[{...input.scenes[0],sources:['missing']}]}),/declared source/);
  assert.throws(()=>customProject({...input,scenes:[{...input.scenes[0],seconds:6.33}]}),/half-second/);
});

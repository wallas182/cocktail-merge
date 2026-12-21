import test from 'node:test';
import assert from 'node:assert/strict';
import {DRINKS,canMerge,goalsFor} from '../src/catalog.js';

test('apenas drinks de mesmo nível podem evoluir',()=>{
  assert.equal(canMerge(0,0),true);
  assert.equal(canMerge(1,1),true);
  assert.equal(canMerge(0,1),false);
  assert.equal(canMerge(DRINKS.length-1,DRINKS.length-1),false);
});
test('fase 1 pede 7 Caipirinhas e 8 Frozens',()=>{
  assert.deepEqual(goalsFor(1),[{tier:1,count:7,made:0},{tier:2,count:8,made:0}]);
});
test('o progresso de uma fase não altera o modelo',()=>{
  const a=goalsFor(1);a[0].made=7;assert.equal(goalsFor(1)[0].made,0);
});

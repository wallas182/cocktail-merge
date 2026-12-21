import test from "node:test";
import assert from "node:assert/strict";
import { DRINKS, goalsFor, canMerge } from "../src/catalog.js";

test("Bebidas iguais podem ser combinadas", () => {
  assert.equal(canMerge(0, 0), true);
});

test("Bebidas diferentes não podem ser combinadas", () => {
  assert.equal(canMerge(0, 1), false);
});

test("A última bebida não pode evoluir", () => {
  const lastTier = DRINKS.length - 1;

  assert.equal(canMerge(lastTier, lastTier), false);
});

test("A primeira fase possui as missões corretas", () => {
  assert.deepEqual(goalsFor(1), [
    { tier: 1, count: 3, made: 0 },
    { tier: 2, count: 1, made: 0 },
  ]);
});

test("Uma nova partida começa com objetivos zerados", () => {
  const goals = goalsFor(1);

  goals[0].made = 1;

  assert.equal(goalsFor(1)[0].made, 0);
});

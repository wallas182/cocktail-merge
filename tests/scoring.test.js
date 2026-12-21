import test from "node:test";
import assert from "node:assert/strict";
import { calculatePoints } from "../src/scoring.js";

test("Calcula a pontuação de uma combinação simples", () => {
  assert.equal(calculatePoints(1, 0), 40);
});

test("Aplica o multiplicador de combo duplo", () => {
  assert.equal(calculatePoints(2, 1), 180);
});

test("Aplica o multiplicador de combo triplo", () => {
  assert.equal(calculatePoints(3, 2), 480);
});

import test from "node:test";
import assert from "node:assert/strict";
import { calculatePoints, calculateStars } from "../src/scoring.js";

test("Calcula a pontuação de uma combinação simples", () => {
  assert.equal(calculatePoints(1, 0), 40);
});

test("Aplica o multiplicador de combo duplo", () => {
  assert.equal(calculatePoints(2, 1), 180);
});

test("Aplica o multiplicador de combo triplo", () => {
  assert.equal(calculatePoints(3, 2), 480);
});
test("Retorna uma estrela para uma fase concluída", () => {
  assert.equal(calculateStars(20, 30), 1);
});
test("Retorna duas estrelas para um bom desempenho", () => {
  assert.equal(calculateStars(60, 25), 2);
});
test("Retorna três estrelas para um excelente desempenho", () => {
  assert.equal(calculateStars(100, 20), 3);
});

test("Concede três estrelas para uma partida eficiente", () => {
  assert.equal(calculateStars(290, 14), 3);
});

test("Não concede três estrelas quando ultrapassa 20 lançamentos", () => {
  assert.equal(calculateStars(290, 21), 2);
});

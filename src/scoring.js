export function calculatePoints(tier, combo) {
  const basePoints = 10 * (tier + 1) ** 2;
  const multiplier = combo + 1;

  return basePoints * multiplier;
}
export function calculateStars(score, shots) {
  if (score >= 100 && shots <= 20) {
    return 3;
  }
  if (score >= 50) {
    return 2;
  }
  return 1;
}

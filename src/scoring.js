export function calculatePoints(tier, combo) {
  const basePoints = 10 * (tier + 1) ** 2;
  const multiplier = combo + 1;

  return basePoints * multiplier;
}

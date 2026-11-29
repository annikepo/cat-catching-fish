/* Difficulty levels
   speed: how far fish fall every 20 ms (in % of the game area)
   dropEvery: how often a new fish drops (in milliseconds)
   catnipChance: how often it's catnip instead of a fish (0.25 = 1 in 4) */
export const LEVELS = {
    easy: { name: "Easy", speed: 0.4, dropEvery: 1200, catnipChance: 0.15 },
    medium: { name: "Medium", speed: 0.6, dropEvery: 900, catnipChance: 0.25 },
    hard: { name: "Hard", speed: 0.85, dropEvery: 650, catnipChance: 0.35 },
};

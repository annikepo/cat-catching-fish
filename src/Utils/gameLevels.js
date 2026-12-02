/* Difficulty levels
   speed: how far fish fall every 20 ms (in % of the game area)
   dropEvery: how often a new fish drops (in milliseconds)
   boneChance: how often it's a fish bone instead of a fish (0.25 = 1 in 4) */
export const LEVELS = {
    easy: { name: "Easy", speed: 0.4, dropEvery: 1200, boneChance: 0.15 },
    medium: { name: "Medium", speed: 0.6, dropEvery: 900, boneChance: 0.25 },
    hard: { name: "Hard", speed: 0.85, dropEvery: 650, boneChance: 0.35 },
};

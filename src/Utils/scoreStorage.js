/* Local storage score helpers
   Scores are saved per level, like:
   { easy: { niklas: 12 }, medium: { niklas: 8 }, hard: {} } */

const SCORES_KEY = "scores";

/* Get everyone's best scores for one level */
export const getScores = (level) => {
    const allScores = JSON.parse(localStorage.getItem(SCORES_KEY)) || {};
    return allScores[level] || {};
};

/* Get one player's best score on one level */
export const getBestScore = (username, level) => {
    const scores = getScores(level);
    return scores[username] || 0;
};

/* Save a finished game (returns true if it is a new best) */
export const saveScore = (username, level, score) => {
    const allScores = JSON.parse(localStorage.getItem(SCORES_KEY)) || {};
    const levelScores = allScores[level] || {};

    // Only save if the new score is better
    if (score > (levelScores[username] || 0)) {
        levelScores[username] = score;
        allScores[level] = levelScores;
        localStorage.setItem(SCORES_KEY, JSON.stringify(allScores));
        return true;
    }

    return false;
};

/* Get the top 5 players on one level, highest score first */
export const getLeaderboard = (level) => {
    const scores = getScores(level);
    const players = [];

    for (const username in scores) {
        players.push({ username: username, score: scores[username] });
    }

    players.sort((a, b) => b.score - a.score);

    return players.slice(0, 5);
};

/* Leaderboard popup */
import { getLeaderboard } from "../Utils/scoreStorage";
import { LEVELS } from "../Utils/gameLevels";

function LeaderboardModal({ difficulty, onClose }) {
    /* Top 5 scores on this level from localStorage */
    const leaderboard = getLeaderboard(difficulty);

    return (
        <div className="leaderboard">
            <div className="leaderboard__box">
                <h2 className="leaderboard__title">Top cats: {LEVELS[difficulty].name}</h2>

                {leaderboard.length === 0 && <p>No scores yet. Be the first!</p>}

                <ol className="leaderboard__list">
                    {leaderboard.map((player) => (
                        <li key={player.username} className="leaderboard__item">
                            <span>{player.username}</span>
                            <span>{player.score}</span>
                        </li>
                    ))}
                </ol>

                <button type="button" className="button" onClick={onClose}>
                    Close
                </button>
            </div>
        </div>
    );
}

export default LeaderboardModal;

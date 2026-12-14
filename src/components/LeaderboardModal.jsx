import { useState } from "react";
import { getLeaderboard } from "../Utils/scoreStorage";

export default function LeaderboardModal({
  isOpen,
  onClose,
  currentUsername,
  difficulty = "medium",
}) {
  const [manualLevel, setManualLevel] = useState(null);

 
  if (!isOpen) return null;
  
  const activeLevel = manualLevel ?? difficulty;
  const topPlayers = getLeaderboard(activeLevel);

  function handleClose() {
    setManualLevel(null);
    onClose();
  }

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div className="card modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🏆 Top 5 Leaderboard</h2>
          <button type="button" className="btn btn-secondary" onClick={handleClose}>
            ✕
          </button>
        </div>

        <div
          style={{
            display: "flex",
            gap: "8px",
            justifyContent: "center",
            marginBottom: "14px",
          }}
        >
          {["easy", "medium", "hard"].map((level) => (
            <button
              key={level}
              type="button"
              className={`btn ${
                manualLevel === level ? "btn-primary" : "btn-secondary"
              }`}
              onClick={() => setManualLevel(level)}
            >
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </button>
          ))}
        </div>

        {topPlayers.length === 0 ? (
          <p>
            No scores recorded for <strong>{activeLevel}</strong> yet. Play a
            round to set the first record!
          </p>
        ) : (
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Best Score</th>
              </tr>
            </thead>
            <tbody>
              {topPlayers.map((player, index) => {
                const isCurrent = player.username === currentUsername;
                return (
                  <tr
                    key={player.username}
                    className={isCurrent ? "highlight-row" : ""}
                  >
                    <td>#{index + 1}</td>
                    <td>
                      {player.username} {isCurrent && "(You)"}
                    </td>
                    <td>
                      <strong>{player.score}</strong>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
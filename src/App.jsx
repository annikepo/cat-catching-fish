import { useState, useCallback } from "react";
import LoginScreen from "./components/LoginScreen";
import ApiChallengePanel from "./components/ApiChallengePanel";
import FishCatCanvas from "./components/FishCatCanvas";
import LeaderboardModal from "./components/LeaderboardModal";
import { getCurrentUser, logOut } from "./Utils/localStorageAuth";
import { saveScore, getBestScore } from "./Utils/scoreStorage";
import "./App.css";

function App() {
  const [user, setUser] = useState(() => getCurrentUser());
  const [showLogin, setShowLogin] = useState(false);
  const activePlayer = user || { username: "Guest" };
  // "start" | "playing" | "paused" | "gameover"
  const [gameState, setGameState] = useState("start");
  const [difficulty, setDifficulty] = useState("medium");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [fishCaught, setFishCaught] = useState(0);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const [apiChallenge, setApiChallenge] = useState({
    type: "POINTS_BOOST",
    bonusPerFish: 0,
    targetFish: 0,
    rewardPoints: 0,
  });
  const [challengeCompleted, setChallengeCompleted] = useState(false);

  // Derived directly during render — no useEffect needed!
  const bestScore = getBestScore(activePlayer.username, difficulty);

  // Stable callback so ApiChallengePanel never re-fetches on score/life updates
  const handleSetChallenge = useCallback((newChallenge) => {
    setApiChallenge(newChallenge);
    setChallengeCompleted(false);
  }, []);

  const handleCatchFish = useCallback(
    (points) => {
      const nextFish = fishCaught + 1;
      setFishCaught(nextFish);

      let totalEarned = points;
      if (
        !challengeCompleted &&
        apiChallenge.type === "FISH_SPRINT" &&
        nextFish >= apiChallenge.targetFish
      ) {
        setChallengeCompleted(true);
        totalEarned += apiChallenge.rewardPoints;
      }

      setScore((prev) => prev + totalEarned);
    },
    [fishCaught, challengeCompleted, apiChallenge]
  );

  const handleDeductPoints = useCallback((penalty) => {
    setScore((prev) => Math.max(0, prev - penalty));
  }, []);

  // Wraps setLives so game-over and saveScore run right when lives reach 0
  const handleLivesChange = useCallback(
    (updater) => {
      setLives((prevLives) => {
        const nextLives =
          typeof updater === "function" ? updater(prevLives) : updater;

        if (nextLives <= 0 && gameState === "playing") {
          setGameState("gameover");
          if (user) {
            saveScore(user.username, difficulty, score);
          }
        }
        return nextLives;
      });
    },
    [gameState, user, difficulty, score]
  );

  function handleStartGame() {
    setScore(0);
    setLives(3);
    setFishCaught(0);
    setChallengeCompleted(false);
    setGameState("start");
    // Brief tick resets canvas items before switching to "playing"
    setTimeout(() => setGameState("playing"), 0);
  }

 if (showLogin) {
    return (
      <LoginScreen
        setUser={(loggedInUser) => {
          setUser(loggedInUser);
          setShowLogin(false);
        }}
      />
    );
  }
  return (
    <div className="app-wrapper">
      <header className="hud-bar">
        <div>
          <strong>Purrfect Catch</strong> | <strong>Player:</strong>{" "}
          {activePlayer.username} | <strong>Best ({difficulty}):</strong> {bestScore}
        </div>

        <div className="hud-stats">
          <span>Score: {score}</span>
          <span>Lives: {"❤️".repeat(Math.max(0, lives))}</span>
          <span className="level-badge">{difficulty.toUpperCase()}</span>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {gameState === "playing" && (
            <button
              type="button"
              className="btn btn-warning"
              onClick={() => setGameState("paused")}
            >
              ⏸ Stop
            </button>
          )}
          {gameState === "paused" && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setGameState("playing")}
            >
              ▶ Continue
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowLeaderboard(true)}
          >
            🏆 Ranks
          </button>
          {user ? (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                logOut();
                setUser(null);
                setGameState("start");
              }}
            >
              Log out
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowLogin(true)}
            >
              Log in
            </button>
          )}
        </div>
      </header>

      <ApiChallengePanel onSetChallenge={handleSetChallenge} />

      <FishCatCanvas
        gameState={gameState}
        onStartGame={handleStartGame}
        onResumeGame={() => setGameState("playing")}
        difficulty={difficulty}  
        onChangeDifficulty={setDifficulty}
        score={score}
        onCatchFish={handleCatchFish}
        onDeductPoints={handleDeductPoints}
        setLives={handleLivesChange}
        bonusPoints={apiChallenge.bonusPerFish}
      />

      <LeaderboardModal
        isOpen={showLeaderboard}
        onClose={() => setShowLeaderboard(false)}
        currentUsername={activePlayer.username}
        difficulty={difficulty}
      />
    </div>
  );
}

export default App;
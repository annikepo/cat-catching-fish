import { useState } from "react";
import LoginScreen from "./components/LoginScreen";
import FishCatCanvas from "./components/FishCatCanvas";
import LeaderboardModal from "./components/LeaderboardModal";
import ApiChallengePanel from "./components/ApiChallengePanel";
import { getCurrentUser, logOut } from "./Utils/localStorageAuth";
import { getBestScore, saveScore } from "./Utils/scoreStorage";
import { LEVELS } from "./Utils/gameLevels";
import catImage from "./assets/cat.character.svg";
import catYayImage from "./assets/cat.yay.svg";
import fishImage from "./assets/fish.png";
import boneImage from "./assets/fish-bone.png";

function App() {

    /* Logged in user (null = show login) */
    const [user, setUser] = useState(getCurrentUser());

    /* Which screen to show: "menu", "playing" or "gameOver" */
    const [screen, setScreen] = useState("menu");

    /* Chosen level: "easy", "medium" or "hard" */
    const [difficulty, setDifficulty] = useState("easy");

    /* Result of the last game */
    const [lastScore, setLastScore] = useState(0);
    const [endReason, setEndReason] = useState("");
    const [isNewBest, setIsNewBest] = useState(false);

    /* Challenge from the API, like { fact: "...", goal: 8 } */
    const [challenge, setChallenge] = useState(null);

    /* Leaderboard popup open or closed */
    const [showLeaderboard, setShowLeaderboard] = useState(false);

    if (!user) {
        return <LoginScreen setUser={setUser} />;
    }

    /* Called by FishCatCanvas when the game ends */
    const handleGameOver = (score, reason) => {
        setEndReason(reason);
        setIsNewBest(saveScore(user.username, difficulty, score));
        setLastScore(score);
        setScreen("gameOver");
    };

    /* Log out and go back to the login screen */
    const handleLogOut = () => {
        logOut();
        setUser(null);
        setScreen("menu");
    };

    return (
        <div className="app">
            {/* Top bar */}
            <header className="app__header">
                <h1 className="app__title">Purrfect Catch</h1>
                <div className="app__user">
                    {user.username}
                    {screen !== "playing" && (
                        <button type="button" className="button button--small" onClick={handleLogOut}>
                            Log out
                        </button>
                    )}
                </div>
            </header>

            <main className="app__main">
                {/* Start menu */}
                {screen === "menu" && (
                    <section className="menu">
                        <img className="menu__cat" src={catImage} alt="Cat" />
                        <h2 className="menu__title">Welcome, {user.username}!</h2>

                        {/* Choose a level */}
                        <div className="menu__levels">
                            {Object.keys(LEVELS).map((key) => (
                                <button
                                    key={key}
                                    type="button"
                                    className={key === difficulty ? "menu__level menu__level--active" : "menu__level"}
                                    onClick={() => setDifficulty(key)}
                                >
                                    {LEVELS[key].name}
                                </button>
                            ))}
                        </div>

                        <p>Your best on {LEVELS[difficulty].name}: {getBestScore(user.username, difficulty)}</p>

                        <p className="menu__rules">
                            <img className="menu__icon" src={fishImage} alt="Fish" /> Catch the fish: +1
                            <br />
                            <img className="menu__icon menu__icon--bone" src={boneImage} alt="Fish bone" /> A fish bone or a missed fish: -1 life
                            <br />
                            You have 60 seconds and 9 lives, like a real cat
                        </p>

                        <ApiChallengePanel challenge={challenge} setChallenge={setChallenge} />

                        <div className="menu__buttons">
                            <button type="button" className="button" onClick={() => setScreen("playing")}>
                                Start game
                            </button>
                            <button type="button" className="button" onClick={() => setShowLeaderboard(true)}>
                                Leaderboard
                            </button>
                        </div>
                    </section>
                )}

                {/* The game */}
                {screen === "playing" && (
                    <FishCatCanvas
                        difficulty={difficulty}
                        challengeGoal={challenge && challenge.goal}
                        onGameOver={handleGameOver}
                    />
                )}

                {/* Game over */}
                {screen === "gameOver" && (
                    <section className="menu">
                        {/* Edin's happy cat when you beat your best score */}
                        {isNewBest && <img className="menu__cat" src={catYayImage} alt="Happy cat" />}

                        <h2 className="menu__title">{endReason}</h2>
                        <p className="menu__score">You caught {lastScore} fish</p>
                        <p>Level: {LEVELS[difficulty].name}</p>

                        {isNewBest && <p className="menu__highlight">New best score!</p>}

                        {challenge && lastScore >= challenge.goal && (
                            <p className="menu__highlight">Challenge complete!</p>
                        )}

                        <div className="menu__buttons">
                            <button type="button" className="button" onClick={() => setScreen("playing")}>
                                Play again
                            </button>
                            <button type="button" className="button" onClick={() => setScreen("menu")}>
                                Menu
                            </button>
                            <button type="button" className="button" onClick={() => setShowLeaderboard(true)}>
                                Leaderboard
                            </button>
                        </div>
                    </section>
                )}
            </main>

            {/* Leaderboard popup */}
            {showLeaderboard && (
                <LeaderboardModal difficulty={difficulty} onClose={() => setShowLeaderboard(false)} />
            )}
        </div>
    );
}

export default App;

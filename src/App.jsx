import { useState } from "react";
import LoginScreen from "./components/LoginScreen";
import FishCatCanvas from "./components/FishCatCanvas";
import { getCurrentUser, logOut } from "./Utils/localStorageAuth";
import { getBestScore, saveScore } from "./Utils/scoreStorage";

function App() {

    /* Logged in user (null = show login) */
    const [user, setUser] = useState(getCurrentUser());

    /* Which screen to show: "menu", "playing" or "gameOver" */
    const [screen, setScreen] = useState("menu");

    /* Result of the last game */
    const [lastScore, setLastScore] = useState(0);
    const [isNewBest, setIsNewBest] = useState(false);

    if (!user) {
        return <LoginScreen setUser={setUser} />;
    }

    /* Called by FishCatCanvas when the game ends */
    const handleGameOver = (score) => {
        setIsNewBest(saveScore(user.username, score));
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
                        <div className="menu__cat" />
                        <h2 className="menu__title">Welcome, {user.username}!</h2>
                        <p>Your best score: {getBestScore(user.username)}</p>

                        <p className="menu__rules">
                            <span className="menu__dot" /> Catch the fish: +1
                            <br />
                            <span className="menu__dot menu__dot--catnip" /> Catnip or a missed fish: -1 life
                        </p>

                        <button type="button" className="button" onClick={() => setScreen("playing")}>
                            Start game
                        </button>
                    </section>
                )}

                {/* The game */}
                {screen === "playing" && <FishCatCanvas onGameOver={handleGameOver} />}

                {/* Game over */}
                {screen === "gameOver" && (
                    <section className="menu">
                        <h2 className="menu__title">Game over</h2>
                        <p className="menu__score">You caught {lastScore} fish</p>

                        {isNewBest && <p className="menu__highlight">New best score!</p>}

                        <div className="menu__buttons">
                            <button type="button" className="button" onClick={() => setScreen("playing")}>
                                Play again
                            </button>
                            <button type="button" className="button" onClick={() => setScreen("menu")}>
                                Menu
                            </button>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}

export default App;

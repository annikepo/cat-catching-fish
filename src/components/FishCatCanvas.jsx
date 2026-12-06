/* Game component: blue circles (fish) fall into the orange half circle (cat) */
import { useEffect, useState } from "react";
import { LEVELS } from "../Utils/gameLevels";
import catImage from "../assets/cat.character.svg";
import fishImage from "../assets/fish.png";
import boneImage from "../assets/fish-bone.png";

/* Sound when you catch a fish */
const catchSound = new Audio("/assets/coin.mp3");

/* Game settings (all positions are in % of the game area) */
const CAT_WIDTH = 22; // how wide the cat is
const CAT_STEP = 4; // how far the cat moves per key press
const MOUTH_WIDTH = 10; // how wide the cat's mouth is (fish have to land in here)
const CATCH_LINE = 93; // how far down the cat's mouth is (a fish's head has to reach it)
const START_LIVES = 9; // a cat has 9 lives
const GAME_SECONDS = 60; // how long one game lasts

/* Start values for a new game */
const startGame = {
    catX: 50,
    fish: [],
    score: 0,
    lives: START_LIVES,
    timeLeft: GAME_SECONDS,
    message: "",
    nextId: 1,
};

/* The game is over when the time runs out or the cat has no lives left */
const isGameOver = (game) => {
    return game.lives <= 0 || game.timeLeft <= 0;
};

/* Put the cat at a spot (0 = left edge, 100 = right edge) */
const moveCatTo = (game, x) => {
    // Keep the cat inside the game area
    const catX = Math.min(100 - CAT_WIDTH / 2, Math.max(CAT_WIDTH / 2, x));

    return { ...game, catX: catX };
};

/* Move the cat left (-1) or right (1) with the keys */
const moveCat = (game, direction) => {
    return moveCatTo(game, game.catX + direction * CAT_STEP);
};

/* Add a new fish (or sometimes a fish bone) at a random spot at the top */
const addFish = (game, level) => {
    if (isGameOver(game)) {
        return game;
    }

    const isBone = Math.random() < level.boneChance;

    const newFish = {
        id: game.nextId,
        x: 5 + Math.random() * 90,
        y: 0,
        type: isBone ? "bone" : "fish",

        // Movement (based on Anni's version): fish wiggle, bones spin round
        angle: Math.random() * Math.PI * 2,
        spin: isBone ? (Math.random() > 0.5 ? 1 : -1) * (0.04 + Math.random() * 0.05) : 0.1,
        swaySize: isBone ? 0.09 : 0.22, // how far it drifts left and right
        swaySpeed: 0.25 + Math.random() * 0.25, // how quickly it drifts
    };

    return { ...game, fish: [...game.fish, newFish], nextId: game.nextId + 1 };
};

/* How much to turn a fish or bone: fish wiggle a little, bones spin all the way round */
const getTurn = (fish) => {
    if (fish.type === "bone") {
        return fish.angle;
    }

    return Math.sin(fish.angle) * 0.18;
};

/* Move every fish down one step and check if the cat caught it */
const moveFish = (game, level) => {
    // Stop everything when the game is over
    if (isGameOver(game)) {
        return game;
    }

    let { score, lives, message } = game;
    const fishLeft = [];

    // Fish fall faster as your score goes up
    const speed = level.speed + score * 0.02;

    for (const fish of game.fish) {
        const newY = fish.y + speed;
        const angle = fish.angle + fish.spin;

        // Drift a little left and right in a wave (but stay inside the game area)
        const newX = Math.min(97, Math.max(3, fish.x + Math.sin(newY * fish.swaySpeed) * fish.swaySize));

        // Is the fish above the cat's mouth, and did it just reach the mouth?
        const isAboveMouth = Math.abs(fish.x - game.catX) < MOUTH_WIDTH / 2;
        const isAtCatchLine = fish.y < CATCH_LINE && newY >= CATCH_LINE;

        if (isAboveMouth && isAtCatchLine) {
            if (fish.type === "fish") {
                score += 1;
                message = "+1";
            } else {
                lives -= 1;
                message = "Fish bone! -1 life";
            }
        } else if (newY > 100) {
            // Fell out of the bottom (only fish cost a life)
            if (fish.type === "fish") {
                lives -= 1;
                message = "Missed!";
            }
        } else {
            fishLeft.push({ ...fish, x: newX, y: newY, angle: angle });
        }
    }

    return { ...game, fish: fishLeft, score: score, lives: lives, message: message };
};

function FishCatCanvas({ difficulty, challengeGoal, onGameOver }) {
    /* Everything in the game lives in this one object */
    const [game, setGame] = useState(startGame);

    /* Settings for the chosen level (easy, medium or hard) */
    const level = LEVELS[difficulty];

    /* Move the fish every 20 milliseconds */
    useEffect(() => {
        const moveTimer = setInterval(() => {
            setGame((current) => moveFish(current, level));
        }, 20);

        // Stop the timer when the game closes
        return () => clearInterval(moveTimer);
    }, [level]);

    /* Drop a new fish every so often (faster on harder levels) */
    useEffect(() => {
        const dropTimer = setInterval(() => {
            setGame((current) => addFish(current, level));
        }, level.dropEvery);

        return () => clearInterval(dropTimer);
    }, [level]);

    /* Count down one second at a time */
    useEffect(() => {
        const clockTimer = setInterval(() => {
            setGame((current) => {
                if (isGameOver(current)) {
                    return current;
                }

                return { ...current, timeLeft: current.timeLeft - 1 };
            });
        }, 1000);

        return () => clearInterval(clockTimer);
    }, []);

    /* Arrow keys (or A / D) move the cat */
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "ArrowLeft" || event.key === "a") {
                event.preventDefault();
                setGame((current) => moveCat(current, -1));
            }

            if (event.key === "ArrowRight" || event.key === "d") {
                event.preventDefault();
                setGame((current) => moveCat(current, 1));
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    /* Play a sound every time the score goes up */
    useEffect(() => {
        if (game.score > 0) {
            catchSound.currentTime = 0;
            catchSound.play();
        }
    }, [game.score]);

    /* Mouse or finger: the cat follows the pointer */
    const handlePointerMove = (event) => {
        const area = event.currentTarget.getBoundingClientRect();

        // Where is the pointer, in % of the game area width?
        const x = ((event.clientX - area.left) / area.width) * 100;

        setGame((current) => moveCatTo(current, x));
    };

    /* Tell App when the game is over, and why */
    useEffect(() => {
        if (game.lives <= 0) {
            onGameOver(game.score, "Out of lives!");
        } else if (game.timeLeft <= 0) {
            onGameOver(game.score, "Time's up!");
        }
    }, [game.lives, game.timeLeft, game.score, onGameOver]);

    return (
        <div className="game">
            {/* Score, time, message and lives */}
            <div className="game__info">
                <span>
                    {level.name} · Score: {game.score}
                    {challengeGoal && ` / ${challengeGoal}`}
                </span>
                <span className={game.timeLeft <= 10 ? "game__time game__time--low" : "game__time"}>
                    {game.timeLeft}s
                </span>
                <span className="game__message">{game.message}</span>
                <span>❤ x {Math.max(game.lives, 0)}</span>
            </div>

            {/* The game area */}
            <div className="game__area" onPointerMove={handlePointerMove} onPointerDown={handlePointerMove}>
                {/* fish.y is where the fish's head is (the bottom of the drawing) */}
                {game.fish.map((fish) => (
                    <img
                        key={fish.id}
                        className={fish.type === "bone" ? "game__fish game__fish--bone" : "game__fish"}
                        src={fish.type === "bone" ? boneImage : fishImage}
                        alt={fish.type === "bone" ? "Fish bone" : "Fish"}
                        draggable="false"
                        style={{
                            left: fish.x + "%",
                            top: fish.y + "%",
                            transform: `translate(-50%, -100%) rotate(${getTurn(fish)}rad)`,
                        }}
                    />
                ))}

                <img
                    className="game__cat"
                    src={catImage}
                    alt="Cat"
                    draggable="false"
                    style={{ left: game.catX + "%" }}
                />
            </div>

            <p className="game__hint">Move the cat with the mouse, your finger, or the arrow keys</p>
        </div>
    );
}

export default FishCatCanvas;

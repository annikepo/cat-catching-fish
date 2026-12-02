/* API component: turns a cat fact into a game challenge */
import { useEffect } from "react";

/* Free API, no key needed */
const API_URL = "https://catfact.ninja/fact?max_length=140";

/* Make a goal from the fact: longer fact = more fish to catch (5 to 15) */
const makeChallenge = (fact) => {
    const goal = Math.min(15, Math.max(5, Math.round(fact.length / 10)));
    return { fact: fact, goal: goal };
};

function ApiChallengePanel({ challenge, setChallenge }) {

    /* Fetch a cat fact when there is no challenge yet */
    useEffect(() => {
        if (challenge) {
            return;
        }

        fetch(API_URL)
            .then((response) => response.json())
            .then((data) => setChallenge(makeChallenge(data.fact)))
            .catch(() => {
                // If the API is down, use a backup fact
                setChallenge(makeChallenge("A group of cats is called a clowder."));
            });
    }, [challenge, setChallenge]);

    /* Still waiting for the API */
    if (!challenge) {
        return (
            <section className="challenge">
                <p>Loading a cat fact...</p>
            </section>
        );
    }

    return (
        <section className="challenge">
            <h3 className="challenge__title">Today's challenge</h3>
            <p className="challenge__goal">Catch {challenge.goal} fish in one game</p>
            <p className="challenge__fact">{challenge.fact}</p>

            {/* Clearing the challenge makes the useEffect fetch a new one */}
            <button type="button" className="button button--small" onClick={() => setChallenge(null)}>
                New challenge
            </button>
        </section>
    );
}

export default ApiChallengePanel;

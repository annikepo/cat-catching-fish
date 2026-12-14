import { useState, useEffect, useCallback } from "react";

export default function ApiChallengePanel({ onSetChallenge }) {
  const [fact, setFact] = useState("Loading daily cat wisdom...");
  const [loading, setLoading] = useState(false);

  const applyCatFact = useCallback(
    (fetchedFact) => {
      setFact(fetchedFact);

      // Dynamically update game rules based on the API response
      if (fetchedFact.length > 95) {
        onSetChallenge({
          type: "POINTS_BOOST",
          bonusPerFish: 5,
          targetFish: 0,
          rewardPoints: 0,
        });
      } else {
        onSetChallenge({
          type: "FISH_SPRINT",
          bonusPerFish: 0,
          targetFish: 5,
          rewardPoints: 50,
        });
      }
    },
    [onSetChallenge]
  );

  const applyOfflineFallback = useCallback(() => {
    setFact("Cats spend 70% of their lives sleeping—stay alert for falling fish!");
    onSetChallenge({
      type: "FISH_SPRINT",
      bonusPerFish: 0,
      targetFish: 5,
      rewardPoints: 50,
    });
  }, [onSetChallenge]);

  async function fetchApiChallenge() {
    setLoading(true);
    try {
      const response = await fetch("https://catfact.ninja/fact");
      const data = await response.json();
      applyCatFact(data.fact);
    } catch {
      applyOfflineFallback();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    fetch("https://catfact.ninja/fact")
      .then((res) => res.json())
      .then((data) => {
        if (!ignore) applyCatFact(data.fact);
      })
      .catch(() => {
        if (!ignore) applyOfflineFallback();
      });

    return () => {
      ignore = true;
    };
  }, [applyCatFact, applyOfflineFallback]);

  return (
    <section className="api-panel">
      <button
        type="button"
        className="btn btn-primary"
        onClick={fetchApiChallenge}
        disabled={loading}
      >
        {loading ? "Fetching..." : "Fun Fact About Cats!"}
      </button>

      <div className="api-details">
        <h3 className="api-heading">🐱 Did you know…</h3>
        <p className="api-fact">"{fact}"</p>
      </div>
    </section>
  );
}
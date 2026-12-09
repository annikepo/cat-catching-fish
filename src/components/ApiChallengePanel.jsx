import { useState, useEffect } from "react";

export default function ApiChallengePanel({ onSetChallenge }) {
  const [fact, setFact] = useState("Loading daily cat wisdom...");
  const [loading, setLoading] = useState(false);

  async function fetchApiChallenge() {
    setLoading(true);
    try {
      const response = await fetch("https://catfact.ninja/fact");
      const data = await response.json();
      const fetchedFact = data.fact;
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
    } catch {
      setFact("Cats spend 70% of their lives sleeping—stay alert for falling fish!");
      onSetChallenge({
        type: "FISH_SPRINT",
        bonusPerFish: 0,
        targetFish: 5,
        rewardPoints: 50,
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchApiChallenge();
  }, []);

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
        <p className="api-fact">"{fact}"</p>
      </div>
    </section>
  );
}
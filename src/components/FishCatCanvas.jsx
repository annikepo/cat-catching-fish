import { useEffect, useRef, useState } from "react";
import { drawAnimatedHarborBg } from "./canvas/drawHarborBg";
import { drawFish, drawBoot, drawFishBone, drawFullTabbyCat } from "./canvas/drawEntities";

const DIFFICULTY_SETTINGS = {
  easy: { baseSpeed: 2.3, speedRange: 1.2, spawnEvery: 54, label: "Easy" },
  medium: { baseSpeed: 3.6, speedRange: 1.8, spawnEvery: 40, label: "Medium" },
  hard: { baseSpeed: 5.2, speedRange: 2.4, spawnEvery: 27, label: "Hard" },
};

const LOGICAL_HEIGHT = 500;

// Reuse a single AudioContext across all sound effects to prevent browser lag/limits
let sharedAudioCtx = null;
function getAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

// Synthesized Web Audio "Meow!" sound when catching a big golden fish
function playMeowSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.42);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, now);
    filter.Q.setValueAtTime(2.5, now);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.45);
  } catch {
    // Ignore if browser blocks audio before interaction
  }
}

// Synthesized Web Audio point chime for regular blue fish
function playFishSound(combo = 1) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";

    const comboBoost = Math.min(combo - 1, 6) * 45;
    osc.frequency.setValueAtTime(1046.5 + comboBoost, now);
    osc.frequency.setValueAtTime(1318.5 + comboBoost, now + 0.07);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.25);
  } catch {
    // Ignore if browser blocks audio before interaction
  }
}

function playHazardSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";

    osc.frequency.setValueAtTime(196, now);
    osc.frequency.setValueAtTime(130.81, now + 0.12);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.35);
  } catch {
    // Ignore if browser blocks audio before interaction
  }
}

export default function FishCatCanvas({
  gameState,
  difficulty,
  bonusPoints,
  score,
  onCatchFish,
  onDeductPoints,
  onResumeGame,
  onStartGame,
  onChangeDifficulty,
  setLives,
}) {
 const canvasRef = useRef(null);
  const sizeRef = useRef({
    physicalW: 800,
    physicalH: 500,
    logicalW: 800,
    logicalH: LOGICAL_HEIGHT,
    scale: 1,
  });
  const keysRef = useRef({ left: false, right: false });
  const catXRef = useRef(355);
  const prevCatXRef = useRef(355);
  const catYOffsetRef = useRef(0);
  const catVelocityYRef = useRef(0);
  const [isMuted, setIsMuted] = useState(false);
  const isMutedRef = useRef(false);

  // Keep latest callbacks in a ref so the animation loop never restarts on score/life updates
  const callbacksRef = useRef({ onCatchFish, onDeductPoints, setLives, bonusPoints });
  useEffect(() => {
    callbacksRef.current = { onCatchFish, onDeductPoints, setLives, bonusPoints };
  });

  function triggerJump() {
    if (gameState !== "playing" || catYOffsetRef.current > 0) return;
    catVelocityYRef.current = -12;
  }

  // Persistent refs for Stop/Continue & dynamic physics
  const itemsRef = useRef([]);
  const popupsRef = useRef([]);
  const particlesRef = useRef([]);
  const frameCountRef = useRef(0);
  const mouthOpenTimerRef = useRef(0);
  const hurtTimerRef = useRef(0);
  const meowTimerRef = useRef(0);
  const shakeTimerRef = useRef(0);
  const comboRef = useRef(0);
  const caughtInRoundRef = useRef(0);

  // Reset board when starting a fresh game
  useEffect(() => {
    if (gameState === "start") {
      itemsRef.current = [];
      popupsRef.current = [];
      particlesRef.current = [];
      frameCountRef.current = 0;
      mouthOpenTimerRef.current = 0;
      catYOffsetRef.current = 0;
      catVelocityYRef.current = 0;
      hurtTimerRef.current = 0;
      meowTimerRef.current = 0;
      shakeTimerRef.current = 0;
      comboRef.current = 0;
      caughtInRoundRef.current = 0;
      catXRef.current = 355;
      prevCatXRef.current = 355;
    }
  }, [gameState]);

  // Keyboard movement listeners
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = true;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = true;
      }
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        if (gameState === "playing" && catYOffsetRef.current <= 0) {
          catVelocityYRef.current = -12;
        }
      }
    };
    const handleKeyUp = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = false;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [gameState]);

  // Keep canvas sized cleanly without resetting on every state update
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

   const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const physicalW = Math.round(rect.width * dpr);
      const physicalH = Math.round(rect.height * dpr);
      const logicalW = Math.max(
        320,
        Math.round(LOGICAL_HEIGHT * (rect.width / rect.height))
      );
      const scale = physicalH / LOGICAL_HEIGHT;

      sizeRef.current = {
        physicalW,
        physicalH,
        logicalW,
        logicalH: LOGICAL_HEIGHT,
        scale,
      };

      if (canvas.width !== physicalW || canvas.height !== physicalH) {
  canvas.width = physicalW;
  canvas.height = physicalH;

      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  // Main dynamic game loop (only restarts when gameState or difficulty changes!)
  useEffect(() => {
    if (gameState !== "playing") return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const settings = DIFFICULTY_SETTINGS[difficulty] || DIFFICULTY_SETTINGS.medium;
    let animationId;

    function spawnParticles(x, y, colors) {
      for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.4;
        const speed = 2 + Math.random() * 4;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          color: colors[i % colors.length],
          size: 3 + Math.random() * 3,
          life: 24,
        });
      }
    }

    function loop() {
     const { physicalW, physicalH, logicalW, logicalH, scale } = sizeRef.current;

      // Sync physical buffer size right before drawing so a resize never leaves a blank frame
      if (canvas.width !== physicalW || canvas.height !== physicalH) {
        canvas.width = physicalW;
        canvas.height = physicalH;
      }

      frameCountRef.current++;
      ctx.save();
      ctx.scale(scale, scale);

      // Screen shake on hazard impact
      if (shakeTimerRef.current > 0) {
        shakeTimerRef.current--;
        const shakeX = (Math.random() - 0.5) * 10;
        const shakeY = (Math.random() - 0.5) * 10;
        ctx.translate(shakeX, shakeY);
      }

      ctx.clearRect(0, 0, logicalW, logicalH);
      drawAnimatedHarborBg(ctx, logicalW, logicalH, frameCountRef.current);

      // Move cat
      const moveSpeed = difficulty === "hard" ? 9.5 : 8;
      if (keysRef.current.left) catXRef.current -= moveSpeed;
      if (keysRef.current.right) catXRef.current += moveSpeed;
      catXRef.current = Math.max(0, Math.min(logicalW - 90, catXRef.current));

      // Jump gravity
      if (catYOffsetRef.current > 0 || catVelocityYRef.current !== 0) {
        catYOffsetRef.current -= catVelocityYRef.current;
        catVelocityYRef.current += 0.72;
        if (catYOffsetRef.current <= 0) {
          catYOffsetRef.current = 0;
          catVelocityYRef.current = 0;
        }
      }
      const catBottomY = logicalH - 10 - catYOffsetRef.current;

      const deltaX = catXRef.current - prevCatXRef.current;
      const moveDir = Math.max(-1, Math.min(1, deltaX / 4));
      prevCatXRef.current = catXRef.current;

      // Dynamic speed ramp as you catch more fish
      const speedRamp = Math.min(2.2, caughtInRoundRef.current * 0.06);
      const dynamicSpawn = Math.max(
        18,
        settings.spawnEvery - Math.floor(caughtInRoundRef.current / 4)
      );

      // Spawn objects with dynamic falling motion parameters
      if (frameCountRef.current % dynamicSpawn === 0) {
        const rand = Math.random();
        let type = "fish";
        if (rand < 0.17) type = "boot";
        else if (rand < 0.34) type = "bone";
        else if (rand > 0.82) type = "golden";

        itemsRef.current.push({
          x: 40 + Math.random() * (logicalW - 100),
          y: -30,
          speed:
            (type === "golden" ? settings.baseSpeed + 1.1 : settings.baseSpeed) +
            speedRamp +
            Math.random() * settings.speedRange,
          swayAmplitude: type === "fish" ? 1.8 : type === "golden" ? 2.6 : 0.7,
          swaySpeed: 0.05 + Math.random() * 0.05,
          angle: Math.random() * Math.PI * 2,
          spinSpeed:
            type === "boot" || type === "bone"
              ? (Math.random() > 0.5 ? 1 : -1) * (0.04 + Math.random() * 0.05)
              : 0.1,
          type,
        });
      }

      let fishNearby = false;

      // Update & draw 2D HTML Canvas falling items
      itemsRef.current = itemsRef.current.filter((item) => {
        item.y += item.speed;
        item.angle += item.spinSpeed;
        item.x += Math.sin(item.y * item.swaySpeed) * item.swayAmplitude;
        item.x = Math.max(10, Math.min(logicalW - 55, item.x));

        if (item.type === "bone") {
          drawFishBone(ctx, item.x, item.y, item.angle);
        } else if (item.type === "boot") {
          drawBoot(ctx, item.x, item.y, item.angle);
        } else if (item.type === "golden") {
          drawFish(ctx, item.x, item.y, true, item.angle);
        } else {
          drawFish(ctx, item.x, item.y, false, item.angle);
        }

        const isHazard = item.type === "boot" || item.type === "bone";

        // Open cat mouth when any fish drops close
        if (
          !isHazard &&
          item.y > logicalH - 210 &&
          item.y < logicalH - 45 &&
          Math.abs(item.x - (catXRef.current + 25)) < 85
        ) {
          fishNearby = true;
        }

        // Hitbox moves up with the jumping cat
        const hitCat =
          item.y > catBottomY - 105 &&
          item.y < catBottomY - 2 &&
          item.x > catXRef.current - 15 &&
          item.x < catXRef.current + 80;

        if (hitCat) {
          if (isHazard) {
            if (!isMutedRef.current) playHazardSound();
            comboRef.current = 0;
            hurtTimerRef.current = 24;
            shakeTimerRef.current = 12;
            callbacksRef.current.setLives((prev) => prev - 1);

            spawnParticles(catXRef.current + 45, logicalH - 75, [
              "#ef4444",
              "#fca5a5",
              "#ffffff",
            ]);
            popupsRef.current.push({
              x: catXRef.current + 12,
              y: logicalH - 125,
              text: item.type === "bone" ? "Bone! -1 ❤️" : "Boot! -1 ❤️",
              color: "#f87171",
              life: 34,
            });
          } else if (item.type === "golden") {
            if (!isMutedRef.current) playMeowSound();
            comboRef.current += 1;
            caughtInRoundRef.current += 1;
            meowTimerRef.current = 45;
            mouthOpenTimerRef.current = 18;
            callbacksRef.current.setLives((prev) => Math.min(5, prev + 1));

            spawnParticles(catXRef.current + 45, logicalH - 95, [
              "#facc15",
              "#fb7185",
              "#fef08a",
              "#ffffff",
            ]);
            popupsRef.current.push({
              x: catXRef.current + 10,
              y: logicalH - 135,
              text: "+1 ❤️ Life!",
              color: "#fb7185",
              life: 38,
            });
          } else {
            comboRef.current += 1;
            caughtInRoundRef.current += 1;
            if (!isMutedRef.current) playFishSound(comboRef.current);

            const comboMultiplier =
              comboRef.current >= 5 ? 2 : comboRef.current >= 3 ? 1.5 : 1;
            const hardBonus = difficulty === "hard" ? 5 : 0;
            const basePts = 10 + (callbacksRef.current.bonusPoints || 0) + hardBonus;
            const pts = Math.round(basePts * comboMultiplier);

            callbacksRef.current.onCatchFish(pts);
            mouthOpenTimerRef.current = 16;

            spawnParticles(catXRef.current + 45, logicalH - 85, [
              "#38bdf8",
              "#bae6fd",
              "#fef08a",
            ]);
            popupsRef.current.push({
              x: catXRef.current + 18,
              y: logicalH - 125,
              text:
                comboRef.current >= 3
                  ? `+${pts}! (${comboRef.current}x)`
                  : `+${pts}!`,
              color: "#fef08a",
              life: 32,
            });
          }
          return false;
        }

        return item.y < logicalH + 30;
      });

      if (mouthOpenTimerRef.current > 0) mouthOpenTimerRef.current--;
      if (hurtTimerRef.current > 0) hurtTimerRef.current--;
      if (meowTimerRef.current > 0) meowTimerRef.current--;

      // Draw 2D HTML Canvas full-body standing Tabby Cat
      drawFullTabbyCat(ctx, catXRef.current, catBottomY, {
        isMouthOpen:
          fishNearby ||
          mouthOpenTimerRef.current > 0 ||
          catYOffsetRef.current > 2,
        isHurt: hurtTimerRef.current > 0,
        isMeowing: meowTimerRef.current > 0,
        walkPhase: frameCountRef.current * 0.32,
        moveDir,
      });

      // Draw burst particles
      particlesRef.current = particlesRef.current.filter((pt) => {
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.22;
        pt.life--;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        return pt.life > 0;
      });

      // Floating feedback popups
      popupsRef.current = popupsRef.current.filter((p) => {
        p.y -= 1.3;
        p.life--;
        ctx.font = "bold 21px sans-serif";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 4;
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
        return p.life > 0;
      });

      // Live Combo Badge (with fallback for older Safari)
      if (comboRef.current >= 2) {
        ctx.font = "bold 18px sans-serif";
        ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(logicalW - 145, 14, 130, 34, 17);
        } else {
          ctx.rect(logicalW - 145, 14, 130, 34);
        }
        ctx.fill();

        ctx.fillStyle = comboRef.current >= 5 ? "#facc15" : "#38bdf8";
        ctx.fillText(`🔥 ${comboRef.current}x Combo!`, logicalW - 132, 37);
      }

      ctx.restore();
      animationId = requestAnimationFrame(loop);
    }

    animationId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationId);
  }, [gameState, difficulty]);

  // Responsive touch/mouse drag support
  function handlePointerMove(e) {
    if (gameState !== "playing" || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
   const { logicalW } = sizeRef.current;
    const pointerX = ((e.clientX - rect.left) / rect.width) * logicalW;
    catXRef.current = Math.max(
      0,
      Math.min(logicalW - 90, pointerX - 45)
    );
  }

  return (
    <div className="canvas-wrapper">
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerDown={triggerJump}
      />

      {gameState !== "playing" && (
        <div className="overlay-screen">
          <h2>
            {gameState === "paused"
              ? "⏸️ Game Paused"
              : gameState === "start"
              ? "🐱 Ready to Catch Fish?"
              : "Game Over!"}
          </h2>
          <p>
            {gameState === "paused"
              ? "Take a breather! Click Continue when you are ready."
              : gameState === "start"
              ? "Blue fish = +Points | Big Golden Fish = Meow! +1 ❤️ | Boots & Bones = -1 ❤️"
              : `Final Score: ${score}`}
          </p>

          <div className="level-selector">
            <span>Level:</span>
            {["easy", "medium", "hard"].map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`btn level-btn ${
                  difficulty === lvl ? "active-level" : ""
                }`}
                onClick={() => onChangeDifficulty(lvl)}
              >
                {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
            {gameState === "paused" ? (
              <>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={onResumeGame}
                >
                  ▶ Continue
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onStartGame}
                >
                  Restart
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={onStartGame}
              >
                {gameState === "start" ? "Start Game" : "Play Again"}
              </button>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          const next = !isMuted;
          setIsMuted(next);
          isMutedRef.current = next;
        }}
        style={{
          position: "absolute",
          top: "14px",
          left: "14px",
          zIndex: 15,
          background: "rgba(15, 23, 42, 0.72)",
          color: "#ffffff",
          border: "none",
          borderRadius: "999px",
          padding: "6px 12px",
          fontWeight: "bold",
          cursor: "pointer",
        }}
        title={isMuted ? "Unmute sound" : "Mute sound"}
      >
        {isMuted ? "🔇 Muted" : "🔊 Sound"}
      </button>
    </div>
  );
}
// Crisp vector Fish (Big Golden Fish = +1 Life & Meow; Blue Fish = +Points)
export function drawFish(ctx, x, y, isGolden = false, wobble = 0) {
  ctx.save();
  ctx.translate(x + 22, y - 12);
  if (isGolden) {
    ctx.scale(1.4, 1.4); // Noticeably larger "Big Fish"
    ctx.shadowColor = "rgba(250, 204, 21, 0.85)";
    ctx.shadowBlur = 14;
  } else {
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
  }
  ctx.rotate(Math.sin(wobble) * 0.2);

  // Tail fin
  ctx.fillStyle = isGolden ? "#f59e0b" : "#0284c7";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-26, -11);
  ctx.lineTo(-26, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body
  ctx.fillStyle = isGolden ? "#facc15" : "#38bdf8";
  ctx.beginPath();
  ctx.ellipse(2, 0, 18, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Belly highlight
  ctx.shadowColor = "transparent";
  ctx.fillStyle = isGolden ? "#fef08a" : "#bae6fd";
  ctx.beginPath();
  ctx.ellipse(3, 4, 12, 5, 0, 0, Math.PI);
  ctx.fill();

  // Heart emblem on Big Golden Fish so players know it grants +1 Life
  if (isGolden) {
    ctx.fillStyle = "#ef4444";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("♥", -4, 4);
  }

  // Eye
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(11, -3, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(12, -3, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Tumbling vector Boot
export function drawBoot(ctx, x, y, angle = 0) {
  ctx.save();
  ctx.translate(x + 20, y - 14);
  ctx.rotate(angle);
  ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;

  ctx.fillStyle = "#92400e";
  ctx.strokeStyle = "#1c1917";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-12, -18);
  ctx.lineTo(4, -18);
  ctx.lineTo(4, 2);
  ctx.quadraticCurveTo(20, 2, 22, 12);
  ctx.lineTo(-12, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#d97706";
  ctx.fillRect(-12, -18, 16, 5);
  ctx.fillStyle = "#292524";
  ctx.fillRect(-13, 10, 36, 5);

  ctx.restore();
}

// Spinning vector Fish Bone
export function drawFishBone(ctx, x, y, angle = 0) {
  ctx.save();
  ctx.translate(x + 20, y - 10);
  ctx.rotate(angle);
  ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;

  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(14, 0);
  [-9, -1, 7].forEach((rx) => {
    ctx.moveTo(rx, -9);
    ctx.lineTo(rx, 9);
  });
  ctx.moveTo(-18, 0);
  ctx.lineTo(-24, -7);
  ctx.moveTo(-18, 0);
  ctx.lineTo(-24, 7);
  ctx.stroke();

  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(14, 0);
  [-9, -1, 7].forEach((rx) => {
    ctx.moveTo(rx, -9);
    ctx.lineTo(rx, 9);
  });
  ctx.moveTo(-18, 0);
  ctx.lineTo(-24, -7);
  ctx.moveTo(-18, 0);
  ctx.lineTo(-24, 7);
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(13, -8);
  ctx.lineTo(25, 0);
  ctx.lineTo(13, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(17, -1, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Expressive Full-Body Cat with Feline Gait, Lean, Ear Twitch & Meow Jump
export function drawFullTabbyCat(
  ctx,
  x,
  bottomY,
  { isMouthOpen, isHurt, isMeowing, walkPhase, moveDir }
) {
  ctx.save();
  const isMoving = Math.abs(moveDir) > 0.1;

  // Feline pounce hop when moving or celebrating a "Meow!" life-up
  const runBounce = isMoving ? Math.abs(Math.sin(walkPhase)) * 7 : 0;
  const meowJump = isMeowing ? 16 : 0;
  ctx.translate(x + 45, bottomY - runBounce - meowJump);

  // Subtle agile body tilt in the direction the cat is running
  ctx.rotate(moveDir * 0.08);

  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;

  const furMain = "#f59e0b";
  const furBelly = "#fde68a";
  const stripeColor = "#b45309";
  const outline = "#1c1917";

  // 1. Expressive S-curve Cat Tail
  const tailSwing = isMoving
    ? Math.sin(walkPhase * 1.2) * 0.45
    : Math.sin(walkPhase * 0.4) * 0.25;
  ctx.save();
  ctx.translate(20, -26);
  ctx.rotate(tailSwing);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(22, -10, 8, -32, 24, -44);
  ctx.stroke();

  ctx.strokeStyle = furMain;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(22, -10, 8, -32, 24, -44);
  ctx.stroke();
  ctx.restore();

  // 2. Agile Paws & Striding Legs
  const leftStride = isMoving ? Math.sin(walkPhase) * 8 : 0;
  const rightStride = isMoving ? -Math.sin(walkPhase) * 8 : 0;

  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;

  // Left Leg & Paw
  ctx.save();
  ctx.translate(-13, -24);
  ctx.rotate(leftStride * 0.04);
  ctx.fillStyle = furMain;
  ctx.beginPath();
  ctx.roundRect(-7, 0, 14, 24, 7);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Right Leg & Paw
  ctx.save();
  ctx.translate(13, -24);
  ctx.rotate(rightStride * 0.04);
  ctx.fillStyle = furMain;
  ctx.beginPath();
  ctx.roundRect(-7, 0, 14, 24, 7);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 3. Full Torso
  ctx.fillStyle = furMain;
  ctx.beginPath();
  ctx.roundRect(-24, -66, 48, 48, 20);
  ctx.fill();
  ctx.stroke();

  // Cream Belly Patch
  ctx.shadowColor = "transparent";
  ctx.fillStyle = furBelly;
  ctx.beginPath();
  ctx.ellipse(0, -40, 14, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body Tabby Stripes
  ctx.fillStyle = stripeColor;
  ctx.beginPath();
  ctx.roundRect(-22, -52, 8, 4, 2);
  ctx.roundRect(-22, -43, 7, 4, 2);
  ctx.roundRect(14, -52, 8, 4, 2);
  ctx.roundRect(15, -43, 7, 4, 2);
  ctx.fill();

  // 4. Front Paws (reach up excitedly when catching or meowing!)
  const pawLift = isMeowing ? -16 : isMouthOpen ? -9 : -leftStride * 0.5;
  ctx.fillStyle = furMain;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3;

  // Left Front Paw
  ctx.beginPath();
  ctx.roundRect(-31, -56 + pawLift, 12, 24, 6);
  ctx.fill();
  ctx.stroke();

  // Right Front Paw
  ctx.beginPath();
  ctx.roundRect(19, -56 - pawLift * 0.6, 12, 24, 6);
  ctx.fill();
  ctx.stroke();

  // 5. Head & Twitching Ears
  ctx.save();
  ctx.translate(0, -86);
  const earTwitch = Math.sin(walkPhase * 0.7) * 0.06;

  // Left Ear
  ctx.save();
  ctx.rotate(-earTwitch);
  ctx.fillStyle = furMain;
  ctx.beginPath();
  ctx.moveTo(-28, -12);
  ctx.lineTo(-22, -40);
  ctx.lineTo(-6, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fda4af";
  ctx.beginPath();
  ctx.moveTo(-23, -15);
  ctx.lineTo(-20, -32);
  ctx.lineTo(-10, -22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Right Ear
  ctx.save();
  ctx.rotate(earTwitch);
  ctx.fillStyle = furMain;
  ctx.beginPath();
  ctx.moveTo(28, -12);
  ctx.lineTo(22, -40);
  ctx.lineTo(6, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fda4af";
  ctx.beginPath();
  ctx.moveTo(23, -15);
  ctx.lineTo(20, -32);
  ctx.lineTo(10, -22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Round Tabby Head
  ctx.fillStyle = furMain;
  ctx.beginPath();
  ctx.ellipse(0, 0, 33, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Forehead Tabby Stripes
  ctx.fillStyle = stripeColor;
  ctx.beginPath();
  ctx.roundRect(-2, -25, 4, 9, 2);
  ctx.roundRect(-10, -23, 4, 7, 2);
  ctx.roundRect(6, -23, 4, 7, 2);
  ctx.fill();

  // Eyes (Happy ^ ^ when meowing, >< when hurt, wide cartoon eyes otherwise)
  if (isHurt) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-17, -10);
    ctx.lineTo(-9, -6);
    ctx.lineTo(-17, -2);
    ctx.moveTo(17, -10);
    ctx.lineTo(9, -6);
    ctx.lineTo(17, -2);
    ctx.stroke();
  } else if (isMeowing) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-13, -6, 6, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(13, -6, 6, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#fef9c3";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-13, -7, 8, 0, Math.PI * 2);
    ctx.arc(13, -7, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = outline;
    ctx.beginPath();
    ctx.arc(-12 + moveDir * 2, -7, 3.2, 0, Math.PI * 2);
    ctx.arc(12 + moveDir * 2, -7, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pink Nose
  ctx.fillStyle = "#fb7185";
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 1, 4, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Mouth
  if (isMouthOpen || isMeowing) {
    ctx.fillStyle = "#7f1d1d";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 14, 15, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.ellipse(0, 18, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-4, 7, 4, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4, 7, 4, 0, Math.PI);
    ctx.stroke();
  }

  // Wavy Black Whiskers
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-24, 1);
  ctx.quadraticCurveTo(-32, -3, -40, 1);
  ctx.moveTo(-24, 7);
  ctx.quadraticCurveTo(-32, 11, -40, 7);
  ctx.moveTo(24, 1);
  ctx.quadraticCurveTo(32, -3, 40, 1);
  ctx.moveTo(24, 7);
  ctx.quadraticCurveTo(32, 11, 40, 7);
  ctx.stroke();

  // Speech Bubble "Meow! ❤️" when catching a big golden fish
  if (isMeowing) {
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(26, -54, 96, 30, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e11d48";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("Meow! +1 ❤️", 34, -34);
  }

  ctx.restore();
  ctx.restore();
}
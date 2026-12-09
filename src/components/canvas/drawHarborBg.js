export function drawAnimatedHarborBg(ctx, width, height, frame) {
  // 1. Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.62);
  sky.addColorStop(0, "#7dd3fc");
  sky.addColorStop(1, "#e0f2fe");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height * 0.62);

  // 2. Drifting cartoon clouds
  const drawCloud = (baseX, y, scale) => {
    const x = ((baseX + frame * 0.25) % (width + 200)) - 100;
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.beginPath();
    ctx.arc(x, y, 22 * scale, 0, Math.PI * 2);
    ctx.arc(x + 20 * scale, y - 8 * scale, 26 * scale, 0, Math.PI * 2);
    ctx.arc(x + 44 * scale, y, 20 * scale, 0, Math.PI * 2);
    ctx.fill();
  };
  drawCloud(120, 75, 1.0);
  drawCloud(460, 55, 0.8);
  drawCloud(720, 95, 1.15);

  // 3. Distant coastal cliffs
  ctx.fillStyle = "#86efac";
  ctx.beginPath();
  ctx.moveTo(0, height * 0.62);
  ctx.lineTo(0, height * 0.52);
  ctx.quadraticCurveTo(95, height * 0.49, 175, height * 0.62);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(width, height * 0.62);
  ctx.lineTo(width, height * 0.5);
  ctx.quadraticCurveTo(width - 110, height * 0.48, width - 190, height * 0.62);
  ctx.closePath();
  ctx.fill();

  // 4. Turquoise ocean + animated wave lines
  const seaY = height * 0.6;
  const sea = ctx.createLinearGradient(0, seaY, 0, height - 36);
  sea.addColorStop(0, "#38bdf8");
  sea.addColorStop(1, "#0284c7");
  ctx.fillStyle = sea;
  ctx.fillRect(0, seaY, width, height - seaY - 36);

  // 5. Bobbing sailboats on the horizon
  const drawBoat = (x, y, scale) => {
    const bob = Math.sin(frame * 0.04 + x) * 2.5;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(14, -4);
    ctx.lineTo(0, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(16, -4);
    ctx.lineTo(11, 3);
    ctx.lineTo(-6, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  drawBoat(260, seaY + 4, 0.9);
  drawBoat(610, seaY + 6, 0.75);

  // Animated water sparkles
  ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const wx = ((i * 130 + frame * 0.6) % (width - 40)) + 20;
    const wy = seaY + 25 + (i % 3) * 32;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + 28, wy);
    ctx.stroke();
  }

  // 6. Crisp wooden harbor pier across the bottom
  const pierHeight = 85;
  const pierY = height - pierHeight;
  ctx.fillStyle = "#d97706";
  ctx.fillRect(0, pierY, width, pierHeight);
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(0, pierY, width, 12);

  // Pier plank lines & outline
  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, pierY);
  ctx.lineTo(width, pierY);
  ctx.stroke();

  for (let px = 40; px < width; px += 80) {
    ctx.beginPath();
    ctx.moveTo(px, pierY);
    ctx.lineTo(px, height);
    ctx.stroke();
  }
}
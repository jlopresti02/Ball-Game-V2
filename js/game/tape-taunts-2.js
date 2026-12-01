// More tale of the tape taunts (Joe, 2026-12-01), on top of the tale of the
// tape intro (tale-tape.js) and the first batch (tape-taunts.js):
//
// Islam Makhachev ("cheesecake"): holds up his California Cheesecake on its
//   plate in his outside glove, shows it off with a sparkle.
// Daniel Cormier ("snackcake"): a Salkilld creme cake in his outside glove,
//   two big bites (CHOMP!, Tony's eating sound), crumbs falling.
// Max Holloway ("energy"): cracks a Maxx Energy can (PSSHT), tips it back
//   and chugs, then AHH!
// Fedor Emelianenko ("crown"): lifts his gold crown up in both gloves and
//   crowns himself; it stays on his head for the rest of the card.
// Francis Ngannou ("hulk"): hulks out, quick: green skin, the green glow,
//   fists clenched down shaking, RAGE!, then calms back down.
// Only ever the fighter's own two gloves. Hooks: tapeTauntKind, tapeOwnLen
// and tickTapeOwn (tape-taunts.js), drawTapeFighter (tale-tape.js).
"use strict";

var TAPE2_LEN = { cheesecake: 1.6, snackcake: 1.6, energy: 1.6, crown: 1.5, hulk: 1.3 };
var TAPE2_CAKE_BITES = [0.5, 0.9];
var TAPE2_CAN = { crack: 0.3, up: 0.5, down: 1.15 };
var TAPE2_CROWN_ON = 0.85; // when the crown sits down on his head
var TAPE2_HULK_IN = 0.18, TAPE2_HULK_OUT = 0.28;

function tape2Kind(ch) {
  if (ch.id === "c-islam-makhachev") return "cheesecake";
  if (ch.id === "c-daniel-cormier") return "snackcake";
  if (ch.id === "c-max-holloway") return "energy";
  if (ch.id === "c-fedor-emelianenko") return "crown";
  if (ch.id === "c-francis-ngannou") return "hulk";
  return null;
}
function tape2Len(kind) { return TAPE2_LEN[kind] || 0; }

// Sounds, once each.
function tape2Tick(kind, st, i, snd) {
  if (kind === "snackcake") {
    if (!snd["skc" + i] && st >= TAPE2_CAKE_BITES[0] - 0.05 && st < TAPE2_LEN.snackcake) { snd["skc" + i] = true; withClip("burritoEat", function () { playClip("burritoEat", 0.95); }); } // a sound effect, not a voice line
  } else if (kind === "energy") {
    if (!snd["can" + i] && st >= TAPE2_CAN.crack && st < TAPE2_CAN.crack + 0.3) { snd["can" + i] = true; tape2CanSound(); }
  } else if (kind === "crown") {
    if (!snd["crn" + i] && st >= TAPE2_CROWN_ON && st < TAPE2_CROWN_ON + 0.3) { snd["crn" + i] = true; if (typeof playEmCrown === "function") playEmCrown(); }
  } else if (kind === "hulk") {
    if (!snd["hlk" + i] && st >= 0 && st < 0.3) { snd["hlk" + i] = true; if (typeof playNgRoar === "function") playNgRoar(); }
  } else if (kind === "cheesecake") {
    if (!snd["chz" + i] && st >= 0.35 && st < 0.6) { snd["chz" + i] = true; if (typeof playEmGlint === "function") playEmGlint(); }
  }
}
// The tab cracking and the fizz (code-made, a sound effect).
function tape2CanSound() {
  if (typeof ngAudio !== "function" || typeof caneBurst !== "function") return;
  ngAudio(function (ac, t) { caneBurst(ac, t, 3200, 2, 0.6, 0.05); caneBurst(ac, t + 0.04, 5000, 0.7, 0.25, 0.4); });
}

// How hulked out Francis is (0..1): fast in, a hold, back out.
function tape2HulkK(sig) {
  if (sig < 0) return 0;
  var L = TAPE2_LEN.hulk;
  return tapeSmooth(sig / TAPE2_HULK_IN) * tapeSmooth((L - sig) / TAPE2_HULK_OUT);
}
// His look while he's green (the portrait art).
var tape2HulkLooks = {};
function tapeHulkLook(ch, sig) {
  var k = tape2HulkK(sig);
  if (k <= 0 || !ch.look || typeof ngHex !== "function") return ch.look;
  var L = tape2HulkLooks[ch.id] || (tape2HulkLooks[ch.id] = Object.assign({}, ch.look));
  L.skin = ngHex(ch.look.skin || "#6b4a34", NG_GREEN, k);
  return L;
}
// Behind the ring: the green glow round Francis.
function drawTape2Aura(kind, x, y, pr, sig) {
  if (kind !== "hulk") return;
  var k = tape2HulkK(sig);
  if (k <= 0) return;
  ctx.save();
  var pulse = 0.5 + 0.5 * Math.sin(sig * 30);
  var g = ctx.createRadialGradient(x, y, pr * 0.8, x, y, pr * 1.6);
  g.addColorStop(0, "rgba(90,220,80," + (0.55 + 0.25 * pulse) * k + ")"); g.addColorStop(1, "rgba(90,220,80,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, pr * 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Where the gloves go. True if it was one of these taunts.
function tape2Gloves(kind, g, x, y, pr, sig, side) {
  if (!TAPE2_LEN[kind]) return false;
  var out = side < 0 ? 0 : 1, inn = 1 - out, gl = g[out], L = TAPE2_LEN[kind];
  var inK = tapeSmooth(sig / 0.25) * tapeSmooth((L - sig) / 0.25);
  if (kind === "cheesecake") { // the plate up on his outside glove, shown off at the camera
    var p = tape2CakeSpot(x, y, pr, sig, side);
    gl.x = p.x; gl.y = p.y + pr * 0.2; gl.s = 1 + 0.1 * inK;
    g[inn].y += Math.sin(sig * 16) * 2;
  } else if (kind === "snackcake") {
    var s = tape2BiteState(x, y, pr, sig, side);
    gl.x = s.glove.x; gl.y = s.glove.y;
    g[inn].y += Math.sin(sig * 18) * 2;
  } else if (kind === "energy") {
    var c = tape2CanState(x, y, pr, sig, side);
    gl.x = c.x; gl.y = c.y;
    g[inn].y += Math.sin(sig * 18) * 2;
  } else if (kind === "crown") { // both gloves on the crown, up high, then down onto his head
    var cp = tape2CrownSpot(x, y, pr, sig), hold = sig < TAPE2_CROWN_ON + 0.08 ? 1 : 1 - tapeSmooth((sig - TAPE2_CROWN_ON - 0.08) / 0.35);
    [0, 1].forEach(function (j) {
      var tx = cp.x + (j ? 1 : -1) * cp.s * 1.15, ty = cp.y - cp.s * 0.45;
      var a = tapeSmooth(sig / 0.22) * hold;
      g[j].x += (tx - g[j].x) * a; g[j].y += (ty - g[j].y) * a;
    });
  } else if (kind === "hulk") { // fists clenched down by his sides, shaking
    var k = tape2HulkK(sig);
    [0, 1].forEach(function (j) {
      g[j].x += (j ? 1 : -1) * pr * 0.15 * k + Math.sin(sig * 60 + j * 2) * 4 * k;
      g[j].y += pr * 0.28 * k + Math.cos(sig * 53 + j) * 3 * k;
      g[j].s = 1 + 0.25 * k;
    });
  }
  return true;
}

// Islam: where the cheesecake sits (centre of the plate).
function tape2CakeSpot(x, y, pr, sig, side) {
  var L = TAPE2_LEN.cheesecake, low = { x: x + side * pr * 0.7, y: y + pr * 0.7 }, show = { x: x + side * pr * 0.62, y: y + pr * 0.42 };
  var a = tapeSmooth(sig / 0.3) * tapeSmooth((L - sig) / 0.3);
  return { x: low.x + (show.x - low.x) * a, y: low.y + (show.y - low.y) * a - Math.sin(Math.max(0, sig - 0.3) * 7) * 3 * a, a: a };
}
// DC: the cake's end at his mouth for each bite, back to chew.
function tape2BiteState(x, y, pr, sig, side) {
  var mouth = { x: x - side * pr * 0.05, y: y - pr * 0.1 }, low = { x: x + side * pr * 0.7, y: y + pr * 0.75 };
  var hold = { x: x + side * pr * 0.6, y: y + pr * 0.15 }, b0 = TAPE2_CAKE_BITES, L = TAPE2_LEN.snackcake;
  var eaten = 0; for (var i = 0; i < b0.length; i++) if (sig >= b0[i]) eaten++;
  var near = 0, P;
  if (sig < 0.3) { var a = tapeSmooth(sig / 0.3); P = { x: low.x + (hold.x - low.x) * a, y: low.y + (hold.y - low.y) * a }; }
  else if (sig < b0[b0.length - 1] + 0.25) {
    for (var j = 0; j < b0.length; j++) { var d = sig - b0[j]; if (d > -0.14 && d < 0.2) near = d < 0 ? tapeSmooth((d + 0.14) / 0.14) : 1 - tapeSmooth(d / 0.2); }
    P = { x: hold.x + (mouth.x - hold.x) * near * 0.35, y: hold.y + (mouth.y - hold.y) * near * 0.55 };
  } else { var v = tapeSmooth((sig - b0[b0.length - 1] - 0.25) / (L - b0[b0.length - 1] - 0.25)); P = { x: hold.x + (low.x - hold.x) * v, y: hold.y + (low.y - hold.y) * v }; }
  return { glove: P, mouth: mouth, eaten: eaten, near: near };
}
// Max: the glove holding the can, and how far it's tipped back.
function tape2CanState(x, y, pr, sig, side) {
  var C = TAPE2_CAN, L = TAPE2_LEN.energy, low = { x: x + side * pr * 0.7, y: y + pr * 0.75 }, hold = { x: x + side * pr * 0.55, y: y + pr * 0.25 };
  var mouth = { x: x + side * pr * 0.18, y: y - pr * 0.02 };
  var inA = tapeSmooth(sig / 0.25), outA = tapeSmooth((sig - C.down) / (L - C.down));
  var up = tapeSmooth((sig - C.up) / 0.18) * (1 - tapeSmooth((sig - C.down + 0.15) / 0.18));
  var P = { x: low.x + (hold.x - low.x) * inA, y: low.y + (hold.y - low.y) * inA };
  P = { x: P.x + (mouth.x - P.x) * up, y: P.y + (mouth.y - P.y) * up };
  P = { x: P.x + (low.x - P.x) * outA, y: P.y + (low.y - P.y) * outA };
  return { x: P.x, y: P.y, tip: up, open: sig >= C.crack, crackT: sig - C.crack };
}
// Fedor: where the crown is (its base centre) and its size.
function tape2CrownSpot(x, y, pr, sig) {
  var s = pr * 0.4, head = { x: x, y: y - pr * 0.42 }, high = { x: x, y: y - pr * 1.1 };
  if (sig < 0) return { x: head.x, y: head.y, s: s };
  var up = tapeSmooth(sig / 0.3), down = tapeSmooth((sig - 0.45) / (TAPE2_CROWN_ON - 0.45));
  var start = { x: x, y: y + pr * 0.3 };
  var px = start.x + (high.x - start.x) * up, py = start.y + (high.y - start.y) * up;
  px += (head.x - px) * down; py += (head.y - py) * down;
  return { x: px, y: py, s: s };
}

// Behind the gloves: the cheesecake, the snack cake, the can.
function drawTape2Behind(kind, g, gr, x, y, pr, sig, side) {
  if (sig < 0) return;
  var gl = g[side < 0 ? 0 : 1];
  if (kind === "cheesecake" && typeof drawCheesecake === "function") {
    var p = tape2CakeSpot(x, y, pr, sig, side);
    drawCheesecake(p.x, p.y, pr / 52, 0);
  } else if (kind === "snackcake" && typeof skbCreme === "function") {
    var s = tape2BiteState(x, y, pr, sig, side), len = pr * 1.35, cut = s.eaten * 0.24 * len;
    var ang = side < 0 ? -0.4 : Math.PI + 0.4, ux = Math.cos(ang), uy = Math.sin(ang);
    var cx = gl.x + ux * len * 0.32, cy = gl.y + uy * len * 0.32;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(ang);
    ctx.beginPath(); ctx.rect(-len, -len, len * 1.5 - cut, len * 2); ctx.clip();
    skbCreme(0, 0, len, 1, 0);
    if (cut > 0) { // the bitten end: sponge and the creme filling
      var ex = len / 2 - cut, h = len * 0.36;
      ctx.fillStyle = "#f6dc98"; ctx.beginPath(); ctx.ellipse(ex, 0, h * 0.22, h * 0.48, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fffaf0"; ctx.beginPath(); ctx.ellipse(ex, 0, h * 0.13, h * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  } else if (kind === "energy" && typeof drawMaxxCan === "function") {
    var c = tape2CanState(x, y, pr, sig, side), h = pr * 1.2;
    ctx.save();
    ctx.translate(c.x, c.y); ctx.rotate(-side * 1.9 * c.tip); // tipped back toward his mouth
    drawMaxxCan(0, h * 0.3, h, 1, { open: c.open, noShadow: true });
    if (c.open && c.crackT < 0.35) { // the spray as it cracks
      var u = c.crackT / 0.35;
      for (var q = 0; q < 7; q++) {
        var a = -Math.PI / 2 + (q / 6 - 0.5) * 1.6, dd = h * (0.15 + 0.6 * u);
        ctx.fillStyle = "rgba(200,240,255," + (1 - u) + ")";
        ctx.beginPath(); ctx.arc(Math.cos(a) * dd * 0.6, -h * 0.7 + Math.sin(a) * dd, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }
}

// Over everything: CHOMP!, PSSHT, AHH!, the crown on his head, RAGE!, the sparkle.
function drawTape2Front(kind, g, gr, x, y, pr, sig, side, st) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  if (kind === "crown" && st > 0) { // the crown (stays on once it's on)
    var cp = tape2CrownSpot(x, y, pr, sig >= 0 ? sig : TAPE2_CROWN_ON + 1);
    if (typeof drawEmCrown === "function") drawEmCrown(cp.x, cp.y, cp.s, Math.min(1, st / 0.15));
    var d = st - TAPE2_CROWN_ON;
    if (d >= 0 && d < 0.5) { // a glint and CROWNED as it lands
      tape2Star(cp.x + cp.s * 0.7, cp.y - cp.s * 1.1, pr * 0.22 * Math.sin(Math.PI * d / 0.5));
      tape2Word("CROWNED!", x - side * pr * 1.05, y - pr * 0.55, d, "#f2c230", side, 34);
    }
    if (sig >= 0) { // re-draw the gloves on top of it while they hold it
      var hold = sig < TAPE2_CROWN_ON + 0.08;
      if (hold && typeof drawTapeGlove === "function") { var ch = balls && balls[side < 0 ? 0 : 1] && balls[side < 0 ? 0 : 1].char; if (ch) [0, 1].forEach(function (j) { drawTapeGlove(ch, g[j], gr, side); }); }
    }
  }
  if (sig >= 0) {
    if (kind === "cheesecake") {
      var p = tape2CakeSpot(x, y, pr, sig, side), sp = sig - 0.35;
      if (sp > 0 && sp < 0.7) tape2Star(p.x + side * pr * 0.25, p.y - pr * 0.3, pr * 0.2 * Math.sin(Math.PI * sp / 0.7));
      if (sp > 0) tape2Word("CALIFORNIA CHEESECAKE!", x, y - pr * 0.98, sp, "#ffd23f", 0, 22);
    } else if (kind === "snackcake") {
      var s = tape2BiteState(x, y, pr, sig, side), b0 = TAPE2_CAKE_BITES;
      for (var i = 0; i < b0.length; i++) {
        var dd = sig - b0[i];
        if (dd < 0 || dd > 0.45) continue;
        for (var q = 0; q < 6; q++) {
          var cx = s.mouth.x + side * pr * (0.15 + 0.06 * q) + Math.sin(q * 2.1 + i) * 10, cy = s.mouth.y + 10 + 520 * dd * dd + q * 3;
          ctx.globalAlpha = Math.max(0, 1 - dd / 0.45); ctx.fillStyle = q % 2 ? "#f8cf6a" : "#fffaf0";
          ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (dd < 0.32) tape2Word("CHOMP!", x - side * pr * 0.9, y - pr * 0.75 - i * 6, dd, "#ffb627", side);
      }
    } else if (kind === "energy") {
      var c = tape2CanState(x, y, pr, sig, side);
      if (c.open && c.crackT < 0.35) tape2Word("PSSHT!", x - side * pr * 0.9, y - pr * 0.8, c.crackT, "#7fe3ff", side);
      var ah = sig - TAPE2_CAN.down;
      if (ah > 0 && ah < 0.45) tape2Word("AHH!", x - side * pr * 0.9, y - pr * 0.8, ah, "#ffd23f", side);
    } else if (kind === "hulk") {
      var k = tape2HulkK(sig);
      if (sig > 0.12 && k > 0.05) { ctx.globalAlpha = k; tape2Word("RAGE!", x - side * pr * 1.0, y - pr * 0.55, sig - 0.12, "#7cff5c", side, 44); ctx.globalAlpha = 1; }
    }
  }
  ctx.restore();
}
function tape2Word(text, tx, ty, d, col, side, size) {
  var pop = tapePop(Math.min(1, d / 0.12));
  ctx.save(); ctx.translate(tx, ty); ctx.rotate(-side * 0.15); ctx.scale(pop, pop);
  ctx.font = "900 " + (size || 40) + "px " + TAPE_IMPACT;
  ctx.lineWidth = 7; ctx.strokeStyle = "#000"; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = col; ctx.fillText(text, 0, 0);
  ctx.restore();
}
function tape2Star(gx, gy, s) {
  if (s <= 0) return;
  ctx.save(); ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.beginPath(); ctx.moveTo(gx, gy - s); ctx.lineTo(gx + s * 0.2, gy - s * 0.2); ctx.lineTo(gx + s, gy); ctx.lineTo(gx + s * 0.2, gy + s * 0.2);
  ctx.lineTo(gx, gy + s); ctx.lineTo(gx - s * 0.2, gy + s * 0.2); ctx.lineTo(gx - s, gy); ctx.lineTo(gx - s * 0.2, gy - s * 0.2); ctx.closePath(); ctx.fill();
  ctx.restore();
}

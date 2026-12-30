(function () {
  if (window.__kdsThemeBound) return;
  window.__kdsThemeBound = true;

  function initHeaderScroll() {
    var header = document.querySelector(".site-header, .gjs-navbar.site-header, #header");
    if (!header || header.dataset.kdsScrollBound) return;
    header.dataset.kdsScrollBound = "true";
    window.addEventListener("scroll", function () {
      header.classList.toggle("scrolled", window.scrollY > 40);
    });
  }

  function initMobileNav() {
    document.querySelectorAll('[data-gjs-type="p_website.navbar"], .gjs-navbar').forEach(function (nav) {
      var toggleBtn = nav.querySelector(".mobile-nav-toggle");
      var navMenu = nav.querySelector(".gjs-navbar-links");
      if (!toggleBtn || !navMenu || toggleBtn.dataset.bound) return;
      toggleBtn.dataset.bound = "true";
      toggleBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = !navMenu.classList.contains("open");
        navMenu.classList.toggle("open", open);
        toggleBtn.classList.toggle("open", open);
        toggleBtn.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", function (e) {
        if (!navMenu.contains(e.target) && !toggleBtn.contains(e.target)) {
          navMenu.classList.remove("open");
          toggleBtn.classList.remove("open");
          toggleBtn.setAttribute("aria-expanded", "false");
        }
      });
      navMenu.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          navMenu.classList.remove("open");
          toggleBtn.classList.remove("open");
          toggleBtn.setAttribute("aria-expanded", "false");
        });
      });
    });
  }

  function initExpandables() {
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    function setBodyOpen(body, open) {
      if (!body) return;
      body.style.height = open ? "auto" : "0px";
      body.style.opacity = open ? "1" : "0";
    }

    function syncToggle(section, open) {
      var toggle = section.querySelector(".expand-toggle");
      if (!toggle) return;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function animateOpen(section) {
      if (section._expandOpen) return;
      section._expandOpen = true;
      var body = section.querySelector(".expand-body");
      section.classList.add("is-open");
      syncToggle(section, true);
      if (!body) return;
      if (reduceMotion) {
        setBodyOpen(body, true);
        return;
      }
      var start = body.getBoundingClientRect().height;
      body.style.height = start + "px";
      body.style.opacity = start > 1 ? getComputedStyle(body).opacity : "0";
      body.offsetHeight;
      body.style.height = body.scrollHeight + "px";
      body.style.opacity = "1";
      body.addEventListener("transitionend", function onEnd(e) {
        if (e.propertyName !== "height") return;
        if (section._expandOpen) body.style.height = "auto";
        body.removeEventListener("transitionend", onEnd);
      });
    }

    function animateClose(section) {
      if (!section._expandOpen) return;
      section._expandOpen = false;
      var body = section.querySelector(".expand-body");
      section.classList.remove("is-open");
      syncToggle(section, false);
      if (!body) return;
      if (reduceMotion) {
        setBodyOpen(body, false);
        return;
      }
      var start = body.getBoundingClientRect().height || body.scrollHeight;
      body.style.height = start + "px";
      body.offsetHeight;
      body.style.height = "0px";
      body.style.opacity = "0";
    }

    document.querySelectorAll(".expand-section, .machine-card").forEach(function (section) {
      if (section.dataset.kdsExpandBound) return;
      var hdr = section.querySelector(".expand-header");
      var body = section.querySelector(".expand-body");
      if (!hdr || !body) return;
      section.dataset.kdsExpandBound = "true";
      section._expandOpen = section.classList.contains("is-open");
      if (!section._expandOpen) setBodyOpen(body, false);
      syncToggle(section, section._expandOpen);
      hdr.addEventListener("click", function () {
        if (canHover) return;
        if (section._expandOpen) animateClose(section);
        else animateOpen(section);
      });
      if (canHover) {
        section.addEventListener("mouseenter", function () {
          animateOpen(section);
        });
        section.addEventListener("mouseleave", function () {
          animateClose(section);
        });
      }
    });

    function openExpandFromHash(animate) {
      var id = location.hash.slice(1);
      if (!id) return;
      var section = document.getElementById(id);
      if (!section || !section.classList.contains("expand-section")) return;
      if (section._expandOpen) return;
      if (animate) animateOpen(section);
      else {
        section._expandOpen = true;
        section.classList.add("is-open");
        setBodyOpen(section.querySelector(".expand-body"), true);
        syncToggle(section, true);
      }
    }

    openExpandFromHash(false);
    if (!window.__kdsHashExpandBound) {
      window.__kdsHashExpandBound = true;
      window.addEventListener("hashchange", function () {
        openExpandFromHash(true);
      });
    }
  }

  function initProceduralBackgrounds() {
    var canvases = Array.prototype.slice.call(
      document.querySelectorAll(".procedural-bg-canvas[data-proc-scene]")
    );
    if (!canvases.length) return;

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var ACCENT = "244, 202, 74";
    var ACCENT_HOT = "255, 184, 0";
    var WHITE = "255, 255, 255";

    function rgba(rgb, a) {
      return "rgba(" + rgb + "," + a + ")";
    }

    function drawBlueprintGrid(ctx, w, h, step, majorEvery, alphaScale) {
      var s = alphaScale || 1;
      ctx.save();
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.strokeStyle = rgba(WHITE, 0.048 * s);
      for (var x = 0; x <= w; x += step) {
        ctx.moveTo(Math.floor(x) + 0.5, 0);
        ctx.lineTo(Math.floor(x) + 0.5, h);
      }
      for (var y = 0; y <= h; y += step) {
        ctx.moveTo(0, Math.floor(y) + 0.5);
        ctx.lineTo(w, Math.floor(y) + 0.5);
      }
      ctx.stroke();

      var major = step * majorEvery;
      ctx.beginPath();
      ctx.strokeStyle = rgba(ACCENT, 0.12 * s);
      for (var mx = 0; mx <= w; mx += major) {
        ctx.moveTo(Math.floor(mx) + 0.5, 0);
        ctx.lineTo(Math.floor(mx) + 0.5, h);
      }
      for (var my = 0; my <= h; my += major) {
        ctx.moveTo(0, Math.floor(my) + 0.5);
        ctx.lineTo(w, Math.floor(my) + 0.5);
      }
      ctx.stroke();

      // Subtle crosshair ticks at major intersections
      ctx.beginPath();
      ctx.strokeStyle = rgba(ACCENT, 0.28 * s);
      for (var cx = major; cx < w; cx += major) {
        for (var cy = major; cy < h; cy += major) {
          ctx.moveTo(cx - 3.5, cy);
          ctx.lineTo(cx + 3.5, cy);
          ctx.moveTo(cx, cy - 3.5);
          ctx.lineTo(cx, cy + 3.5);
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // Precision metric spur gear rendered from a shared module `mod` and 20° pressure angle
    // so every meshing pair shares identical circular pitch (π·mod) and tooth thickness.
    function drawGear(ctx, cx, cy, mod, teeth, angle, strokeColor, fillColor, options) {
      var opts = options || {};
      var pitchR = (mod * teeth) / 2;
      var outerR = pitchR + 0.92 * mod; // slight tip clearance
      var rootR = Math.max(mod * 1.4, pitchR - 1.2 * mod);
      var hubR = Math.min(rootR * 0.42, Math.max(mod * 2.1, pitchR * 0.24));
      var tanAlpha = Math.tan((20 * Math.PI) / 180); // standard 20° pressure angle
      var halfPitchArc = (Math.PI * mod) / 4; // half tooth thickness at pitch circle (exact 50/50)
      var step = (Math.PI * 2) / teeth;

      // Exact angular half-widths at root, pitch, and tip radii
      var halfRootArc = halfPitchArc + (pitchR - rootR) * tanAlpha;
      var halfTipArc = Math.max(mod * 0.14, halfPitchArc - (outerR - pitchR) * tanAlpha);
      var aRoot = Math.min(step * 0.36, halfRootArc / rootR);
      var aPitch = halfPitchArc / pitchR; // equals step / 4
      var aTip = Math.max(step * 0.08, halfTipArc / outerR);
      var midR = (pitchR + outerR) * 0.5;
      var aMid = (aPitch + aTip) * 0.5;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      // Tooth center for tooth i=0 is strictly along local +X (angle = 0)
      ctx.beginPath();
      for (var i = 0; i < teeth; i++) {
        var c = i * step;
        var p0 = c - step * 0.5;
        var p1 = c - aRoot;
        var p2 = c - aPitch;
        var p3 = c - aMid;
        var p4 = c - aTip;
        var p5 = c + aTip;
        var p6 = c + aMid;
        var p7 = c + aPitch;
        var p8 = c + aRoot;

        if (i === 0) ctx.moveTo(Math.cos(p0) * rootR, Math.sin(p0) * rootR);
        else ctx.lineTo(Math.cos(p0) * rootR, Math.sin(p0) * rootR);
        ctx.lineTo(Math.cos(p1) * rootR, Math.sin(p1) * rootR);
        ctx.lineTo(Math.cos(p2) * pitchR, Math.sin(p2) * pitchR);
        ctx.lineTo(Math.cos(p3) * midR, Math.sin(p3) * midR);
        ctx.lineTo(Math.cos(p4) * outerR, Math.sin(p4) * outerR);
        ctx.lineTo(Math.cos(p5) * outerR, Math.sin(p5) * outerR);
        ctx.lineTo(Math.cos(p6) * midR, Math.sin(p6) * midR);
        ctx.lineTo(Math.cos(p7) * pitchR, Math.sin(p7) * pitchR);
        ctx.lineTo(Math.cos(p8) * rootR, Math.sin(p8) * rootR);
      }
      ctx.closePath();
      if (fillColor) {
        ctx.fillStyle = fillColor;
        ctx.fill();
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.2;
      ctx.lineJoin = "round";
      ctx.stroke();

      // Exact pitch circle (dashed) — adjacent gears kiss precisely on this circle
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.arc(0, 0, pitchR, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(ACCENT, 0.28);
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner web rim & lightening holes (only on gears large enough)
      var webR = rootR * 0.82;
      if (webR - hubR > mod * 2.2) {
        ctx.beginPath();
        ctx.arc(0, 0, webR, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(WHITE, 0.16);
        ctx.lineWidth = 1;
        ctx.stroke();

        var holeCount = teeth >= 26 ? 6 : teeth >= 18 ? 5 : 4;
        var holeOrbit = (webR + hubR) * 0.5;
        var holeR = Math.min((webR - hubR) * 0.34, (holeOrbit * Math.PI) / holeCount * 0.58);
        if (holeR > 3) {
          for (var s = 0; s < holeCount; s++) {
            var sa = (s * Math.PI * 2) / holeCount;
            ctx.beginPath();
            ctx.arc(Math.cos(sa) * holeOrbit, Math.sin(sa) * holeOrbit, holeR, 0, Math.PI * 2);
            ctx.strokeStyle = rgba(ACCENT, 0.26);
            ctx.stroke();
          }
        }
      }

      // Shaft hub, bore & keyway
      ctx.beginPath();
      ctx.arc(0, 0, hubR, 0, Math.PI * 2);
      ctx.fillStyle = "#060606";
      ctx.fill();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.15;
      ctx.stroke();

      var boreR = hubR * 0.48;
      ctx.beginPath();
      ctx.arc(0, 0, boreR, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(WHITE, 0.42);
      ctx.lineWidth = 1;
      ctx.stroke();

      // Keyway notch
      var kw = Math.max(2, boreR * 0.42);
      ctx.strokeStyle = rgba(ACCENT, 0.65);
      ctx.strokeRect(-kw * 0.5, -boreR - kw * 0.45, kw, kw * 0.55);

      // Single reference index tick on hub so exact gear-ratio speed difference is readable
      if (opts.indexMark !== false) {
        ctx.beginPath();
        ctx.moveTo(hubR * 0.56, 0);
        ctx.lineTo(rootR * 0.88, 0);
        ctx.strokeStyle = rgba(ACCENT_HOT, 0.4);
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.restore();
    }

    // Given gear A at angle `angleA` with `teethA` meshing with gear B placed along
    // direction `dirAB` (radians), return the exact angle of gear B so tooth peaks
    // of A center squarely inside tooth valleys of B for all time.
    function meshPhase(angleA, teethA, teethB, dirAB) {
      return dirAB + Math.PI - Math.PI / teethB - (teethA / teethB) * (angleA - dirAB);
    }

    function makeHeroScene() {
      var trail = [];
      return function render(ctx, w, h, t) {
        ctx.clearRect(0, 0, w, h);
        drawBlueprintGrid(ctx, w, h, 28, 4, 0.95);

        var isNarrow = w < 760;
        // Scale everything from one coherent dimension so proportions never drift
        var unit = Math.min(w * (isNarrow ? 0.66 : 0.42), h * 0.84);
        if (unit < 200) unit = 200;

        // Shared metric module for the entire 3-gear reduction train
        var mod = unit * 0.0088;
        var Z3 = 28; // Shoulder output bull gear (coaxial with arm shoulder)
        var Z2 = 20; // Intermediate idler/reduction gear
        var Z1 = 12; // Drive motor pinion
        var Rp3 = (mod * Z3) / 2;
        var Rp2 = (mod * Z2) / 2;
        var Rp1 = (mod * Z1) / 2;

        // Horizontal floor datum line anchoring the whole robotic cell
        var floorY = isNarrow ? h * 0.88 : h * 0.845;
        var shoulderX = isNarrow ? w * 0.46 : w * 0.675;
        var pedestalH = unit * 0.42;
        var shoulderY = floorY - pedestalH;

        // Exact tangent gear center positions (no overlap, exact pitch-circle contact)
        var dir32 = 2.42; // down-left from shoulder to intermediate
        var D32 = Rp3 + Rp2;
        var g2x = shoulderX + Math.cos(dir32) * D32;
        var g2y = shoulderY + Math.sin(dir32) * D32;

        var dir21 = 1.24; // down-right from intermediate to motor pinion
        var D21 = Rp2 + Rp1;
        var g1x = g2x + Math.cos(dir21) * D21;
        var g1y = g2y + Math.sin(dir21) * D21;

        // Subtle sweeping CAD scan line
        var scanX = ((t * 44) % (w + 160)) - 80;
        var scanGrad = ctx.createLinearGradient(scanX - 80, 0, scanX, 0);
        scanGrad.addColorStop(0, rgba(ACCENT, 0));
        scanGrad.addColorStop(1, rgba(ACCENT, 0.06));
        ctx.fillStyle = scanGrad;
        ctx.fillRect(scanX - 80, 0, 80, h);
        ctx.beginPath();
        ctx.moveTo(scanX, 0);
        ctx.lineTo(scanX, h);
        ctx.strokeStyle = rgba(ACCENT, 0.14);
        ctx.lineWidth = 1;
        ctx.stroke();

        // Smooth pick-and-place kinematic cycle driven strictly by shoulder gear Z3
        var cycle = t * 0.58;
        // Shoulder oscillates smoothly in upper-right quadrant; output gear Z3 drives arm link 1
        var shoulderCenter = -0.92;
        var shoulderAmp = 0.28;
        var shoulderAng = shoulderCenter + Math.sin(cycle) * shoulderAmp;
        var angle3 = shoulderAng;
        var angle2 = meshPhase(angle3, Z3, Z2, dir32);
        var angle1 = meshPhase(angle2, Z2, Z1, dir21);

        var L1 = unit * 0.3;
        var L2 = unit * 0.255;
        // Elbow bends cleanly forward and slightly lifts/lowers between Station A & B
        var elbowRel = 1.18 + Math.sin(cycle) * 0.42 + Math.cos(cycle * 2) * 0.1;
        var forearmAng = shoulderAng + elbowRel;

        var elbowX = shoulderX + Math.cos(shoulderAng) * L1;
        var elbowY = shoulderY + Math.sin(shoulderAng) * L1;
        var wristX = elbowX + Math.cos(forearmAng) * L2;
        var wristY = elbowY + Math.sin(forearmAng) * L2;

        // 1. Floor datum rail & hatch lines
        var railLeft = shoulderX - unit * 0.46;
        var railRight = Math.min(w - 24, shoulderX + unit * 0.68);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(railLeft, floorY);
        ctx.lineTo(railRight, floorY);
        ctx.strokeStyle = rgba(ACCENT, 0.48);
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Ground hatching under floor datum
        ctx.beginPath();
        for (var hx = railLeft; hx < railRight - 6; hx += 12) {
          ctx.moveTo(hx, floorY);
          ctx.lineTo(hx - 7, floorY + 8);
        }
        ctx.strokeStyle = rgba(WHITE, 0.18);
        ctx.lineWidth = 1;
        ctx.stroke();

        // Two subtle workstation fixtures on the floor rail along the gripper's path
        var stA = shoulderX + unit * 0.24;
        var stB = shoulderX + unit * 0.47;
        [stA, stB].forEach(function (sx, idx) {
          var pw = unit * 0.11;
          var ph = unit * 0.036;
          ctx.fillStyle = rgba(ACCENT, 0.06);
          ctx.strokeStyle = rgba(WHITE, 0.34);
          ctx.lineWidth = 1.1;
          ctx.fillRect(sx - pw / 2, floorY - ph, pw, ph);
          ctx.strokeRect(sx - pw / 2, floorY - ph, pw, ph);
          // Part nest notch
          ctx.beginPath();
          ctx.moveTo(sx - pw * 0.22, floorY - ph);
          ctx.lineTo(sx - pw * 0.22, floorY - ph - 6);
          ctx.lineTo(sx + pw * 0.22, floorY - ph - 6);
          ctx.lineTo(sx + pw * 0.22, floorY - ph);
          ctx.strokeStyle = rgba(ACCENT, 0.45);
          ctx.stroke();
          if (!isNarrow) {
            ctx.font = '500 9px "Manrope", monospace';
            ctx.fillStyle = rgba(WHITE, 0.42);
            ctx.fillText(idx === 0 ? "STN A" : "STN B", sx - 13, floorY + 20);
          }
        });
        ctx.restore();

        // 2. Bolted structural pedestal / gearbox column anchored squarely to the floor datum
        ctx.save();
        var flangeW = unit * 0.34;
        var flangeH = Math.max(9, unit * 0.03);

        // Rear structural column frame cleanly framing the 3-gear reduction train
        var Ro3 = Rp3 + 0.92 * mod;
        var Ro2 = Rp2 + 0.92 * mod;
        var gClear = mod * 1.8;
        var colLeft = g2x - Ro2 - gClear;
        var colRight = shoulderX + Ro3 + gClear;
        var colTop = shoulderY - Ro3 - gClear * 0.8;
        var flangeLeft = colLeft - 14;
        var flangeRight = colRight + 14;

        ctx.beginPath();
        ctx.moveTo(colLeft, floorY - flangeH);
        ctx.lineTo(colLeft, g2y - Ro2 * 0.55);
        ctx.lineTo(shoulderX - Ro3 * 0.55, colTop);
        ctx.lineTo(shoulderX + Ro3 * 0.55, colTop);
        ctx.lineTo(colRight, shoulderY - Ro3 * 0.25);
        ctx.lineTo(colRight, floorY - flangeH);
        ctx.closePath();
        ctx.fillStyle = "rgba(8, 8, 8, 0.72)";
        ctx.fill();
        ctx.strokeStyle = rgba(WHITE, 0.26);
        ctx.lineWidth = 1.15;
        ctx.stroke();

        // Centerline link connecting the 3 gear shaft axes (shows structural bearing plate)
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY);
        ctx.lineTo(g2x, g2y);
        ctx.lineTo(g1x, g1y);
        ctx.strokeStyle = rgba(ACCENT, 0.25);
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);

        // Base mounting flange plate sitting flush on floorY
        ctx.fillStyle = "#0a0a0a";
        ctx.strokeStyle = rgba(ACCENT, 0.65);
        ctx.lineWidth = 1.3;
        ctx.fillRect(flangeLeft, floorY - flangeH, flangeRight - flangeLeft, flangeH);
        ctx.strokeRect(flangeLeft, floorY - flangeH, flangeRight - flangeLeft, flangeH);

        // Anchor bolts along base flange
        [flangeLeft + 14, (flangeLeft + flangeRight) * 0.5, flangeRight - 14].forEach(function (bx) {
          ctx.fillStyle = rgba(ACCENT, 0.55);
          ctx.fillRect(bx - 3.5, floorY - flangeH - 5, 7, 5);
          ctx.strokeStyle = rgba(WHITE, 0.4);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(bx, floorY - flangeH - 6);
          ctx.lineTo(bx, floorY + 7);
          ctx.stroke();
        });

        // Subtle motor housing outline behind Z1 pinion
        ctx.beginPath();
        ctx.arc(g1x, g1y, Rp1 + mod * 2.1, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(WHITE, 0.16);
        ctx.setLineDash([3, 4]);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // 3. Draw the mathematically exact 3-gear reduction train (20° involute-like teeth, shared module)
        drawGear(ctx, shoulderX, shoulderY, mod, Z3, angle3, rgba(ACCENT, 0.72), rgba(ACCENT, 0.04));
        drawGear(ctx, g2x, g2y, mod, Z2, angle2, rgba(ACCENT_HOT, 0.66), rgba(ACCENT, 0.035));
        drawGear(ctx, g1x, g1y, mod, Z1, angle1, rgba(WHITE, 0.54), rgba(WHITE, 0.025));

        // Mark exact pitch contact points between meshing gears
        [
          { x: shoulderX + Math.cos(dir32) * Rp3, y: shoulderY + Math.sin(dir32) * Rp3 },
          { x: g2x + Math.cos(dir21) * Rp2, y: g2y + Math.sin(dir21) * Rp2 },
        ].forEach(function (pt) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = rgba(ACCENT_HOT, 0.85);
          ctx.fill();
        });

        // 4. Outer dashed reach-envelope arc centered on shoulder pivot
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([6, 7]);
        ctx.arc(shoulderX, shoulderY, L1 + L2, -1.35, 0.25);
        ctx.strokeStyle = rgba(ACCENT, 0.22);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Live TCP trail (end-of-arm gripper center point)
        var tcpYOffset = unit * 0.085;
        var tcpX = wristX;
        var tcpY = wristY + tcpYOffset;
        trail.push({ x: tcpX, y: tcpY });
        if (trail.length > 52) trail.shift();
        if (trail.length > 2) {
          for (var k = 1; k < trail.length; k++) {
            var frac = k / trail.length;
            ctx.beginPath();
            ctx.moveTo(trail[k - 1].x, trail[k - 1].y);
            ctx.lineTo(trail[k].x, trail[k].y);
            ctx.strokeStyle = rgba(ACCENT_HOT, frac * 0.55);
            ctx.lineWidth = 1 + frac * 1.1;
            ctx.stroke();
          }
        }

        // 5. Articulated robotic arm links keyed directly onto output gear Z3's shoulder shaft
        function drawRobotLink(ax, ay, bx, by, wStart, wEnd, alpha) {
          var ang = Math.atan2(by - ay, bx - ax);
          var nx = -Math.sin(ang);
          var ny = Math.cos(ang);
          ctx.beginPath();
          ctx.moveTo(ax + nx * wStart, ay + ny * wStart);
          ctx.lineTo(bx + nx * wEnd, by + ny * wEnd);
          ctx.arc(bx, by, wEnd, ang + Math.PI / 2, ang - Math.PI / 2, true);
          ctx.lineTo(ax - nx * wStart, ay - ny * wStart);
          ctx.arc(ax, ay, wStart, ang - Math.PI / 2, ang + Math.PI / 2, true);
          ctx.closePath();
          ctx.fillStyle = rgba(ACCENT, 0.07 * alpha);
          ctx.fill();
          ctx.strokeStyle = rgba(ACCENT, 0.85 * alpha);
          ctx.lineWidth = 1.45;
          ctx.stroke();

          // Internal structural stiffening slot
          var slotA = 0.24;
          var slotB = 0.76;
          var sx0 = ax + (bx - ax) * slotA;
          var sy0 = ay + (by - ay) * slotA;
          var sx1 = ax + (bx - ax) * slotB;
          var sy1 = ay + (by - ay) * slotB;
          ctx.beginPath();
          ctx.moveTo(sx0, sy0);
          ctx.lineTo(sx1, sy1);
          ctx.strokeStyle = rgba(WHITE, 0.25 * alpha);
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        drawRobotLink(shoulderX, shoulderY, elbowX, elbowY, unit * 0.036, unit * 0.028, 1);
        drawRobotLink(elbowX, elbowY, wristX, wristY, unit * 0.026, unit * 0.02, 0.96);

        // Coaxial joints (shoulder keyed to Z3, elbow bearing housing, wrist servo)
        [
          { x: shoulderX, y: shoulderY, r: Math.max(9, mod * 2.5) },
          { x: elbowX, y: elbowY, r: Math.max(7, mod * 1.9) },
          { x: wristX, y: wristY, r: Math.max(5.5, mod * 1.45) },
        ].forEach(function (j) {
          ctx.beginPath();
          ctx.arc(j.x, j.y, j.r, 0, Math.PI * 2);
          ctx.fillStyle = "#080808";
          ctx.fill();
          ctx.strokeStyle = rgba(ACCENT, 0.95);
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(j.x, j.y, j.r * 0.4, 0, Math.PI * 2);
          ctx.fillStyle = rgba(ACCENT, 0.92);
          ctx.fill();
        });

        // 6. Parallel-jaw gripper (level-compensated end-of-arm tooling)
        var jawOpen = 7 + (0.5 + 0.5 * Math.cos(cycle * 2)) * 6;
        var gBodyW = Math.max(18, unit * 0.068);
        var gBodyH = Math.max(10, unit * 0.032);
        var gTop = wristY + Math.max(5.5, mod * 1.45);
        ctx.save();
        ctx.fillStyle = "#090909";
        ctx.strokeStyle = rgba(ACCENT_HOT, 0.88);
        ctx.lineWidth = 1.25;
        ctx.fillRect(wristX - gBodyW / 2, gTop, gBodyW, gBodyH);
        ctx.strokeRect(wristX - gBodyW / 2, gTop, gBodyW, gBodyH);

        // Neck connecting wrist to gripper body
        ctx.fillRect(wristX - 3, wristY + 2, 6, gTop - wristY - 2);
        ctx.strokeRect(wristX - 3, wristY + 2, 6, gTop - wristY - 2);

        // Left & right parallel jaws
        var jawLen = Math.max(14, unit * 0.048);
        ctx.fillStyle = rgba(ACCENT, 0.14);
        ctx.fillRect(wristX - jawOpen - 4, gTop + gBodyH, 4, jawLen);
        ctx.strokeRect(wristX - jawOpen - 4, gTop + gBodyH, 4, jawLen);
        ctx.fillRect(wristX + jawOpen, gTop + gBodyH, 4, jawLen);
        ctx.strokeRect(wristX + jawOpen, gTop + gBodyH, 4, jawLen);

        // TCP crosshair
        ctx.beginPath();
        ctx.arc(tcpX, tcpY, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = rgba(ACCENT_HOT, 0.95);
        ctx.fill();
        ctx.restore();

        // Projection datum lines from TCP
        ctx.save();
        ctx.strokeStyle = rgba(ACCENT, 0.22);
        ctx.setLineDash([3, 5]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tcpX, tcpY);
        ctx.lineTo(tcpX, floorY);
        ctx.moveTo(tcpX, tcpY);
        ctx.lineTo(railRight, tcpY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // 7. Accurate engineering annotations & live kinematics telemetry
        if (w >= 620) {
          ctx.save();
          ctx.font = '600 10.5px "Manrope", monospace';
          var xMm = ((tcpX - shoulderX) / unit) * 1000;
          var yMm = ((floorY - tcpY) / unit) * 1000;
          var deg1 = (shoulderAng * 180) / Math.PI;
          var deg2 = (elbowRel * 180) / Math.PI;

          ctx.fillStyle = rgba(ACCENT, 0.9);
          ctx.fillText("TCP X: " + xMm.toFixed(0) + " mm", tcpX + 18, tcpY - 12);
          ctx.fillText("TCP Y: " + yMm.toFixed(0) + " mm", tcpX + 18, tcpY + 3);

          ctx.fillStyle = rgba(WHITE, 0.52);
          ctx.fillText("θ1 " + deg1.toFixed(1) + "°   θ2 " + deg2.toFixed(1) + "°", railLeft, floorY + 22);
          ctx.fillText("Z1:12  Z2:20  Z3:28  RATIO 2.33:1", shoulderX - unit * 0.44, shoulderY - Rp3 - 18);
          ctx.fillText("REV / KTPL-ROB-04", w - 144, 96);

          ctx.fillStyle = rgba(ACCENT, 0.48);
          ctx.textAlign = "right";
          ctx.fillText("DATUM FLOOR  Y = 0.00 mm", railRight, floorY + 38);
          ctx.textAlign = "left";
          ctx.restore();
        }
      };
    }

    function makeCadWireframeScene() {
      function project(x, y, z, yaw, pitch, cx, cy, scale) {
        var cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
        var cp = Math.cos(pitch), sp = Math.sin(pitch);
        var x1 = x * cyaw - z * syaw;
        var z1 = x * syaw + z * cyaw;
        var y2 = y * cp - z1 * sp;
        var z2 = y * sp + z1 * cp;
        var persp = 4.2 / (4.2 + z2 * 0.55);
        return { x: cx + x1 * scale * persp, y: cy + y2 * scale * persp, z: z2 };
      }

      function drawBox(ctx, hw, hh, hd, ox, oy, oz, yaw, pitch, cx, cy, scale, stroke, fill) {
        var verts = [
          [-hw, -hh, -hd], [hw, -hh, -hd], [hw, hh, -hd], [-hw, hh, -hd],
          [-hw, -hh, hd],  [hw, -hh, hd],  [hw, hh, hd],  [-hw, hh, hd],
        ].map(function (v) {
          return project(v[0] + ox, v[1] + oy, v[2] + oz, yaw, pitch, cx, cy, scale);
        });
        var edges = [
          [0,1],[1,2],[2,3],[3,0],
          [4,5],[5,6],[6,7],[7,4],
          [0,4],[1,5],[2,6],[3,7],
        ];
        if (fill) {
          ctx.beginPath();
          ctx.moveTo(verts[0].x, verts[0].y);
          ctx.lineTo(verts[1].x, verts[1].y);
          ctx.lineTo(verts[2].x, verts[2].y);
          ctx.lineTo(verts[3].x, verts[3].y);
          ctx.closePath();
          ctx.fillStyle = fill;
          ctx.fill();
        }
        ctx.beginPath();
        edges.forEach(function (e) {
          ctx.moveTo(verts[e[0]].x, verts[e[0]].y);
          ctx.lineTo(verts[e[1]].x, verts[e[1]].y);
        });
        ctx.strokeStyle = stroke;
        ctx.stroke();
        return verts;
      }

      function drawRing(ctx, r, ox, oy, oz, yaw, pitch, cx, cy, scale, stroke) {
        ctx.beginPath();
        for (var i = 0; i <= 36; i++) {
          var a = (i / 36) * Math.PI * 2;
          var p = project(ox + Math.cos(a) * r, oy, oz + Math.sin(a) * r, yaw, pitch, cx, cy, scale);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }

      return function render(ctx, w, h, t) {
        ctx.clearRect(0, 0, w, h);
        drawBlueprintGrid(ctx, w, h, 26, 4, 0.9);

        var cx = w * 0.74;
        var cy = h * 0.48;
        var scale = Math.min(w * 0.13, h * 0.25);
        if (scale < 38) scale = 38;

        var yaw = t * 0.28 + 0.55;
        var pitch = 0.46 + Math.sin(t * 0.35) * 0.08;
        var explode = 0.5 + 0.5 * Math.sin(t * 0.7);
        var sep = 0.22 + explode * 0.44;

        // Vertical explosion axis dashed lines
        ctx.save();
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(ACCENT, 0.26);
        [
          [-0.65, -0.65], [0.65, -0.65], [0.65, 0.65], [-0.65, 0.65],
        ].forEach(function (c) {
          var top = project(c[0], -sep - 0.55, c[1], yaw, pitch, cx, cy, scale);
          var bot = project(c[0], sep + 0.55, c[1], yaw, pitch, cx, cy, scale);
          ctx.beginPath();
          ctx.moveTo(top.x, top.y);
          ctx.lineTo(bot.x, bot.y);
          ctx.stroke();
        });
        ctx.setLineDash([]);
        ctx.restore();

        // Exploded sub-assembly layers: base frame, actuator platen, upper head
        ctx.lineWidth = 1.3;
        drawBox(ctx, 1.05, 0.16, 0.85, 0, sep + 0.34, 0, yaw, pitch, cx, cy, scale, rgba(WHITE, 0.44), rgba(WHITE, 0.03));
        drawRing(ctx, 0.52, 0, sep * 0.32 + 0.1, 0, yaw, pitch, cx, cy, scale, rgba(ACCENT, 0.68));
        drawBox(ctx, 0.72, 0.12, 0.72, 0, 0, 0, yaw, pitch, cx, cy, scale, rgba(ACCENT, 0.78), rgba(ACCENT, 0.07));
        drawRing(ctx, 0.34, 0, -sep * 0.4 - 0.08, 0, yaw, pitch, cx, cy, scale, rgba(ACCENT_HOT, 0.78));
        drawBox(ctx, 0.44, 0.26, 0.44, 0, -sep - 0.28, 0, yaw, pitch, cx, cy, scale, rgba(ACCENT, 0.88), rgba(ACCENT, 0.06));

        // Secondary ghost wireframe on left-center for depth
        var gcx = w * 0.34;
        drawBox(ctx, 0.55, 0.55, 0.55, 0, 0, 0, -yaw * 0.6, 0.35, gcx, cy, scale * 0.65, rgba(WHITE, 0.12), null);
        drawRing(ctx, 0.42, 0, 0, 0, -yaw * 0.6, 0.35, gcx, cy, scale * 0.65, rgba(ACCENT, 0.22));

        // Dimension callout bar
        var barY = h * 0.84;
        ctx.strokeStyle = rgba(ACCENT, 0.35);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - scale * 1.1, barY);
        ctx.lineTo(cx + scale * 1.1, barY);
        ctx.moveTo(cx - scale * 1.1, barY - 6);
        ctx.lineTo(cx - scale * 1.1, barY + 6);
        ctx.moveTo(cx + scale * 1.1, barY - 6);
        ctx.lineTo(cx + scale * 1.1, barY + 6);
        ctx.stroke();

        ctx.font = '500 10px "Manrope", monospace';
        ctx.fillStyle = rgba(ACCENT, 0.58);
        ctx.fillText("EXP: " + (explode * 100).toFixed(0) + "%", cx - 22, barY - 8);
      };
    }

    function makeCircuitScene() {
      // Normalized orthogonal trace paths so resize/expand stays smooth
      var routes = [
        [[0.02, 0.24], [0.24, 0.24], [0.3, 0.36], [0.54, 0.36], [0.62, 0.2], [0.88, 0.2], [0.98, 0.2]],
        [[0.04, 0.72], [0.2, 0.72], [0.28, 0.58], [0.46, 0.58], [0.54, 0.74], [0.78, 0.74], [0.86, 0.6], [0.98, 0.6]],
        [[0.18, 0.08], [0.18, 0.42], [0.36, 0.42], [0.44, 0.26], [0.7, 0.26], [0.78, 0.42], [0.96, 0.42]],
        [[0.34, 0.9], [0.34, 0.66], [0.6, 0.66], [0.68, 0.5], [0.84, 0.5], [0.92, 0.34], [0.99, 0.34]],
        [[0.52, 0.06], [0.52, 0.16], [0.72, 0.16], [0.8, 0.28], [0.94, 0.28]],
        [[0.1, 0.52], [0.38, 0.52], [0.46, 0.44], [0.66, 0.44], [0.74, 0.84], [0.95, 0.84]],
      ];

      function pointAlong(pts, u, w, h) {
        var segLens = [];
        var total = 0;
        for (var i = 1; i < pts.length; i++) {
          var dx = (pts[i][0] - pts[i - 1][0]) * w;
          var dy = (pts[i][1] - pts[i - 1][1]) * h;
          var d = Math.hypot(dx, dy);
          segLens.push(d);
          total += d;
        }
        var target = u * total;
        var acc = 0;
        for (var j = 0; j < segLens.length; j++) {
          if (acc + segLens[j] >= target || j === segLens.length - 1) {
            var frac = segLens[j] ? (target - acc) / segLens[j] : 0;
            return {
              x: (pts[j][0] + (pts[j + 1][0] - pts[j][0]) * frac) * w,
              y: (pts[j][1] + (pts[j + 1][1] - pts[j][1]) * frac) * h,
            };
          }
          acc += segLens[j];
        }
        return { x: pts[0][0] * w, y: pts[0][1] * h };
      }

      return function render(ctx, w, h, t) {
        ctx.clearRect(0, 0, w, h);
        drawBlueprintGrid(ctx, w, h, 30, 4, 0.8);

        // Draw routes + nodes
        routes.forEach(function (pts, idx) {
          ctx.beginPath();
          pts.forEach(function (p, i) {
            if (i === 0) ctx.moveTo(p[0] * w, p[1] * h);
            else ctx.lineTo(p[0] * w, p[1] * h);
          });
          ctx.strokeStyle = rgba(WHITE, idx % 2 === 0 ? 0.22 : 0.15);
          ctx.lineWidth = 1.35;
          ctx.stroke();

          pts.forEach(function (p, i) {
            if (i === 0 || i === pts.length - 1 || i % 2 === 0) {
              ctx.beginPath();
              ctx.arc(p[0] * w, p[1] * h, 3.2, 0, Math.PI * 2);
              ctx.fillStyle = "#080808";
              ctx.fill();
              ctx.strokeStyle = rgba(ACCENT, 0.62);
              ctx.lineWidth = 1.25;
              ctx.stroke();
            }
          });

          // Traveling signal pulses
          for (var n = 0; n < 2; n++) {
            var speed = 0.16 + idx * 0.022;
            var u = (t * speed + idx * 0.19 + n * 0.5) % 1;
            var tailU = Math.max(0, u - 0.09);
            var steps = 10;
            for (var s = 0; s < steps; s++) {
              var a = pointAlong(pts, tailU + ((u - tailU) * s) / steps, w, h);
              var b = pointAlong(pts, tailU + ((u - tailU) * (s + 1)) / steps, w, h);
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = rgba(ACCENT_HOT, ((s + 1) / steps) * 0.78);
              ctx.lineWidth = 1.5 + (s / steps) * 1.1;
              ctx.stroke();
            }
            var head = pointAlong(pts, u, w, h);
            ctx.beginPath();
            ctx.arc(head.x, head.y, 2.8, 0, Math.PI * 2);
            ctx.fillStyle = rgba(ACCENT_HOT, 0.95);
            ctx.fill();
          }
        });

        // Subtle servo velocity / telemetry waveform along bottom
        var baseY = h * 0.84;
        ctx.beginPath();
        for (var x = 0; x <= w; x += 6) {
          var env = Math.sin((x / w) * Math.PI);
          var y = baseY - Math.sin(x * 0.022 - t * 2.2) * 14 * env - Math.sin(x * 0.055 + t * 1.4) * 5 * env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(ACCENT, 0.34);
        ctx.lineWidth = 1.25;
        ctx.stroke();
      };
    }

    function makeMetrologyScene() {
      var targets = [
        { x: 0.62, y: 0.36 },
        { x: 0.78, y: 0.62 },
        { x: 0.54, y: 0.58 },
        { x: 0.82, y: 0.32 },
      ];

      return function render(ctx, w, h, t) {
        ctx.clearRect(0, 0, w, h);
        drawBlueprintGrid(ctx, w, h, 26, 4, 0.9);

        // Concentric vernier dial on right
        var cx = w * 0.76;
        var cy = h * 0.5;
        var r = Math.min(w * 0.24, h * 0.66);
        if (r < 54) r = 54;

        ctx.save();
        ctx.translate(cx, cy);
        [1, 0.78, 0.54].forEach(function (m, i) {
          ctx.beginPath();
          ctx.arc(0, 0, r * m, 0, Math.PI * 2);
          ctx.strokeStyle = i === 1 ? rgba(ACCENT, 0.45) : rgba(WHITE, 0.22);
          if (i === 0) ctx.setLineDash([5, 7]);
          else ctx.setLineDash([]);
          ctx.lineWidth = 1.25;
          ctx.stroke();
        });
        ctx.setLineDash([]);

        // Rotating vernier ticks
        ctx.save();
        ctx.rotate(t * 0.14);
        ctx.beginPath();
        for (var i = 0; i < 60; i++) {
          var a = (i * Math.PI * 2) / 60;
          var len = i % 5 === 0 ? 12 : 5;
          ctx.moveTo(Math.cos(a) * (r * 0.78 - len), Math.sin(a) * (r * 0.78 - len));
          ctx.lineTo(Math.cos(a) * (r * 0.78), Math.sin(a) * (r * 0.78));
        }
        ctx.strokeStyle = rgba(ACCENT, 0.62);
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.restore();

        // Counter-rotating sweeping probe arc
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.54, -t * 0.6, -t * 0.6 + 1.25);
        ctx.strokeStyle = rgba(ACCENT_HOT, 0.92);
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.restore();

        // Calibration target lock crosshair gliding smoothly between datum points
        var cycle = Math.max(0, t) * 0.42;
        var idx = ((Math.floor(cycle) % targets.length) + targets.length) % targets.length;
        var nextIdx = (idx + 1) % targets.length;
        var frac = cycle - Math.floor(cycle);
        var ease = frac < 0.5 ? 2 * frac * frac : 1 - Math.pow(-2 * frac + 2, 2) / 2;

        var tx = (targets[idx].x + (targets[nextIdx].x - targets[idx].x) * ease) * w;
        var ty = (targets[idx].y + (targets[nextIdx].y - targets[idx].y) * ease) * h;

        targets.forEach(function (pt) {
          ctx.beginPath();
          ctx.arc(pt.x * w, pt.y * h, 4.5, 0, Math.PI * 2);
          ctx.strokeStyle = rgba(ACCENT, 0.34);
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(pt.x * w, pt.y * h, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = rgba(ACCENT, 0.5);
          ctx.fill();
        });

        ctx.save();
        ctx.strokeStyle = rgba(ACCENT, 0.25);
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tx, 0);
        ctx.lineTo(tx, h);
        ctx.moveTo(0, ty);
        ctx.lineTo(w, ty);
        ctx.stroke();
        ctx.setLineDash([]);

        // Lock reticle square brackets
        var box = 16 + Math.sin(t * 4) * 2.5;
        ctx.strokeStyle = rgba(ACCENT_HOT, 0.85);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(tx - box, ty - box + 6);
        ctx.lineTo(tx - box, ty - box);
        ctx.lineTo(tx - box + 6, ty - box);
        ctx.moveTo(tx + box - 6, ty - box);
        ctx.lineTo(tx + box, ty - box);
        ctx.lineTo(tx + box, ty - box + 6);
        ctx.moveTo(tx + box, ty + box - 6);
        ctx.lineTo(tx + box, ty + box);
        ctx.lineTo(tx + box - 6, ty + box);
        ctx.moveTo(tx - box + 6, ty + box);
        ctx.lineTo(tx - box, ty + box);
        ctx.lineTo(tx - box, ty + box - 6);
        ctx.stroke();
        ctx.restore();

        // Converging tolerance band plot on lower left-mid
        var gx0 = w * 0.12;
        var gx1 = w * 0.54;
        var gy = h * 0.78;
        ctx.strokeStyle = rgba(ACCENT, 0.18);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gx0, gy - 12);
        ctx.lineTo(gx1, gy - 12);
        ctx.moveTo(gx0, gy + 12);
        ctx.lineTo(gx1, gy + 12);
        ctx.stroke();

        ctx.beginPath();
        for (var x = gx0; x <= gx1; x += 5) {
          var p = (x - gx0) / (gx1 - gx0);
          var damp = Math.exp(-p * 2.8);
          var yy = gy + Math.sin(p * 18 - t * 2.4) * 24 * damp;
          if (x === gx0) ctx.moveTo(x, yy);
          else ctx.lineTo(x, yy);
        }
        ctx.strokeStyle = rgba(ACCENT, 0.55);
        ctx.lineWidth = 1.4;
        ctx.stroke();
      };
    }

    var factories = {
      "spm-hero": makeHeroScene,
      "cad-wireframe": makeCadWireframeScene,
      "controls-circuit": makeCircuitScene,
      "metrology-grid": makeMetrologyScene,
    };

    var controllers = canvases
      .map(function (canvas) {
        var name = canvas.getAttribute("data-proc-scene");
        var make = factories[name];
        if (!make) return null;
        var ctx = canvas.getContext("2d");
        if (!ctx) return null;
        var ctrl = {
          canvas: canvas,
          ctx: ctx,
          render: make(),
          w: 0,
          h: 0,
          visible: true,
        };
        ctrl.resize = function () {
          var rect = canvas.parentElement
            ? canvas.parentElement.getBoundingClientRect()
            : canvas.getBoundingClientRect();
          var dpr = Math.min(window.devicePixelRatio || 1, 2);
          ctrl.w = Math.max(1, Math.floor(rect.width));
          ctrl.h = Math.max(1, Math.floor(rect.height));
          canvas.width = Math.floor(ctrl.w * dpr);
          canvas.height = Math.floor(ctrl.h * dpr);
          canvas.style.width = ctrl.w + "px";
          canvas.style.height = ctrl.h + "px";
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          if (reduceMotion) {
            ctrl.render(ctx, ctrl.w, ctrl.h, 1.4);
          }
        };
        return ctrl;
      })
      .filter(Boolean);

    if (!controllers.length) return;

    controllers.forEach(function (c) {
      c.resize();
    });

    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(function (entries) {
        entries.forEach(function (entry) {
          controllers.forEach(function (c) {
            if (c.canvas.parentElement === entry.target || c.canvas === entry.target) {
              c.resize();
            }
          });
        });
      });
      controllers.forEach(function (c) {
        ro.observe(c.canvas.parentElement || c.canvas);
      });
    } else {
      window.addEventListener("resize", function () {
        controllers.forEach(function (c) {
          c.resize();
        });
      });
    }

    if (reduceMotion) return;

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            controllers.forEach(function (c) {
              if (c.canvas === entry.target) {
                c.visible = entry.isIntersecting;
              }
            });
          });
        },
        { rootMargin: "120px 0px" }
      );
      controllers.forEach(function (c) {
        io.observe(c.canvas);
      });
    }

    var startTime = null;
    function frame(now) {
      if (startTime === null) startTime = now;
      var t = Math.max(0, (now - startTime) * 0.001);
      for (var i = 0; i < controllers.length; i++) {
        var c = controllers[i];
        if (c.visible && c.w > 0 && c.h > 0) {
          c.render(c.ctx, c.w, c.h, t);
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function boot() {
    initHeaderScroll();
    initMobileNav();
    initExpandables();
    initProceduralBackgrounds();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

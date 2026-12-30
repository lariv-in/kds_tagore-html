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

    function drawGear(ctx, cx, cy, outerR, teeth, angle, strokeColor, fillColor) {
      var innerR = outerR * 0.84;
      var rootR = outerR * 0.72;
      var hubR = outerR * 0.24;
      var step = (Math.PI * 2) / teeth;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      ctx.beginPath();
      for (var i = 0; i < teeth; i++) {
        var a0 = i * step;
        var a1 = a0 + step * 0.18;
        var a2 = a0 + step * 0.32;
        var a3 = a0 + step * 0.56;
        var a4 = a0 + step * 0.7;
        if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
        ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
        ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
        ctx.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
      }
      ctx.closePath();
      if (fillColor) {
        ctx.fillStyle = fillColor;
        ctx.fill();
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Pitch circle dashed
      ctx.beginPath();
      ctx.setLineDash([4, 5]);
      ctx.arc(0, 0, (outerR + innerR) * 0.5, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(ACCENT, 0.22);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner lightening spokes
      ctx.beginPath();
      ctx.arc(0, 0, rootR, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(WHITE, 0.14);
      ctx.stroke();

      var spokes = teeth >= 18 ? 6 : 5;
      for (var s = 0; s < spokes; s++) {
        var sa = (s * Math.PI * 2) / spokes;
        ctx.beginPath();
        ctx.arc(
          Math.cos(sa) * (rootR * 0.58),
          Math.sin(sa) * (rootR * 0.58),
          rootR * 0.16,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = rgba(ACCENT, 0.22);
        ctx.stroke();
      }

      // Center hub & keyway cross
      ctx.beginPath();
      ctx.arc(0, 0, hubR, 0, Math.PI * 2);
      ctx.strokeStyle = strokeColor;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, hubR * 0.42, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(WHITE, 0.35);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-hubR * 0.7, 0);
      ctx.lineTo(hubR * 0.7, 0);
      ctx.moveTo(0, -hubR * 0.7);
      ctx.lineTo(0, hubR * 0.7);
      ctx.strokeStyle = rgba(ACCENT, 0.45);
      ctx.stroke();

      ctx.restore();
    }

    function makeHeroScene() {
      var trail = [];
      return function render(ctx, w, h, t) {
        ctx.clearRect(0, 0, w, h);
        drawBlueprintGrid(ctx, w, h, 28, 4, 1);

        var isNarrow = w < 760;
        var originX = isNarrow ? w * 0.62 : w * 0.72;
        var originY = isNarrow ? h * 0.56 : h * 0.5;
        var scale = Math.min(w * (isNarrow ? 0.48 : 0.34), h * 0.62);
        if (scale < 90) scale = 90;

        // Subtle sweeping CAD scan line
        var scanX = ((t * 48) % (w + 180)) - 90;
        var scanGrad = ctx.createLinearGradient(scanX - 90, 0, scanX, 0);
        scanGrad.addColorStop(0, rgba(ACCENT, 0));
        scanGrad.addColorStop(1, rgba(ACCENT, 0.08));
        ctx.fillStyle = scanGrad;
        ctx.fillRect(scanX - 90, 0, 90, h);
        ctx.beginPath();
        ctx.moveTo(scanX, 0);
        ctx.lineTo(scanX, h);
        ctx.strokeStyle = rgba(ACCENT, 0.16);
        ctx.lineWidth = 1;
        ctx.stroke();

        // Outer drafting rings & protractor ticks
        ctx.save();
        ctx.translate(originX, originY);
        var ringR = scale * 0.94;
        ctx.beginPath();
        ctx.setLineDash([7, 8]);
        ctx.arc(0, 0, ringR, t * 0.08, t * 0.08 + Math.PI * 2);
        ctx.strokeStyle = rgba(ACCENT, 0.2);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(0, 0, ringR * 0.82, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(WHITE, 0.08);
        ctx.stroke();

        // Degree ticks around outer ring
        ctx.save();
        ctx.rotate(-t * 0.04);
        ctx.beginPath();
        for (var i = 0; i < 72; i++) {
          var a = (i * Math.PI * 2) / 72;
          var len = i % 6 === 0 ? 11 : 5;
          ctx.moveTo(Math.cos(a) * (ringR - len), Math.sin(a) * (ringR - len));
          ctx.lineTo(Math.cos(a) * ringR, Math.sin(a) * ringR);
        }
        ctx.strokeStyle = rgba(ACCENT, 0.28);
        ctx.stroke();
        ctx.restore();

        // Orthographic datum axes
        ctx.beginPath();
        ctx.moveTo(-ringR * 1.15, 0);
        ctx.lineTo(ringR * 1.15, 0);
        ctx.moveTo(0, -ringR * 1.15);
        ctx.lineTo(0, ringR * 1.15);
        ctx.strokeStyle = rgba(WHITE, 0.12);
        ctx.setLineDash([12, 6, 2, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Meshing parametric gear train
        var g1R = scale * 0.38;
        var g1T = 20;
        var g2T = 12;
        var g2R = g1R * (g2T / g1T);
        var g3T = 14;
        var g3R = g1R * (g3T / g1T);

        var g1x = originX - scale * 0.26;
        var g1y = originY - scale * 0.18;
        var g1a = t * 0.35;

        var meshAngle12 = 0.56;
        var dist12 = (g1R + g2R) * 0.915;
        var g2x = g1x + Math.cos(meshAngle12) * dist12;
        var g2y = g1y + Math.sin(meshAngle12) * dist12;
        var g2a = -g1a * (g1T / g2T) + Math.PI / g2T;

        var meshAngle23 = 2.02;
        var dist23 = (g2R + g3R) * 0.915;
        var g3x = g2x + Math.cos(meshAngle23) * dist23;
        var g3y = g2y + Math.sin(meshAngle23) * dist23;
        var g3a = -g2a * (g2T / g3T) + Math.PI / g3T;

        drawGear(ctx, g1x, g1y, g1R, g1T, g1a, rgba(ACCENT, 0.68), rgba(ACCENT, 0.05));
        drawGear(ctx, g2x, g2y, g2R, g2T, g2a, rgba(ACCENT_HOT, 0.62), rgba(ACCENT, 0.04));
        drawGear(ctx, g3x, g3y, g3R, g3T, g3a, rgba(WHITE, 0.42), rgba(WHITE, 0.025));

        // 2-link kinematic robotic / gantry arm tracing a figure-8 work envelope
        var baseX = originX - scale * 0.18;
        var baseY = originY + scale * 0.42;
        var l1 = scale * 0.56;
        var l2 = scale * 0.46;
        var targetX = originX + scale * 0.34 + Math.cos(t * 0.72) * scale * 0.28;
        var targetY = originY - scale * 0.04 + Math.sin(t * 1.44) * scale * 0.2;

        var dx = targetX - baseX;
        var dy = targetY - baseY;
        var dist = Math.hypot(dx, dy);
        var maxReach = l1 + l2 - 6;
        var minReach = Math.abs(l1 - l2) + 6;
        if (dist > maxReach) dist = maxReach;
        if (dist < minReach) dist = minReach;

        var cosA = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist);
        var angToTarget = Math.atan2(dy, dx);
        var shoulderAng = angToTarget - Math.acos(Math.max(-1, Math.min(1, cosA)));
        var elbowX = baseX + Math.cos(shoulderAng) * l1;
        var elbowY = baseY + Math.sin(shoulderAng) * l1;
        var endX = baseX + Math.cos(angToTarget) * dist;
        var endY = baseY + Math.sin(angToTarget) * dist;

        // Toolpath preview envelope (full figure-8 dashed)
        ctx.beginPath();
        for (var p = 0; p <= 80; p++) {
          var pt = (p / 80) * Math.PI * 2;
          var px = originX + scale * 0.34 + Math.cos(pt) * scale * 0.28;
          var py = originY - scale * 0.04 + Math.sin(pt * 2) * scale * 0.2;
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = rgba(ACCENT, 0.22);
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);

        // Recent glowing trail
        trail.push({ x: endX, y: endY });
        if (trail.length > 42) trail.shift();
        if (trail.length > 2) {
          for (var k = 1; k < trail.length; k++) {
            var frac = k / trail.length;
            ctx.beginPath();
            ctx.moveTo(trail[k - 1].x, trail[k - 1].y);
            ctx.lineTo(trail[k].x, trail[k].y);
            ctx.strokeStyle = rgba(ACCENT_HOT, frac * 0.72);
            ctx.lineWidth = 1 + frac * 1.4;
            ctx.stroke();
          }
        }

        // Projection datum lines from end effector
        ctx.save();
        ctx.strokeStyle = rgba(ACCENT, 0.26);
        ctx.setLineDash([3, 5]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(endX, 0);
        ctx.lineTo(endX, endY);
        ctx.moveTo(endX, endY);
        ctx.lineTo(w, endY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Arm links (double rail structural styling)
        function drawLink(ax, ay, bx, by, width, alpha) {
          var ang = Math.atan2(by - ay, bx - ax);
          var nx = -Math.sin(ang) * width;
          var ny = Math.cos(ang) * width;
          ctx.beginPath();
          ctx.moveTo(ax + nx, ay + ny);
          ctx.lineTo(bx + nx, by + ny);
          ctx.lineTo(bx - nx, by - ny);
          ctx.lineTo(ax - nx, ay - ny);
          ctx.closePath();
          ctx.fillStyle = rgba(ACCENT, 0.06 * alpha);
          ctx.fill();
          ctx.strokeStyle = rgba(ACCENT, 0.78 * alpha);
          ctx.lineWidth = 1.4;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.strokeStyle = rgba(WHITE, 0.26 * alpha);
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }

        drawLink(baseX, baseY, elbowX, elbowY, 7, 1);
        drawLink(elbowX, elbowY, endX, endY, 5, 0.92);

        // Joints
        [
          { x: baseX, y: baseY, r: 10 },
          { x: elbowX, y: elbowY, r: 7 },
        ].forEach(function (j) {
          ctx.beginPath();
          ctx.arc(j.x, j.y, j.r, 0, Math.PI * 2);
          ctx.fillStyle = "#080808";
          ctx.fill();
          ctx.strokeStyle = rgba(ACCENT, 0.9);
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(j.x, j.y, j.r * 0.38, 0, Math.PI * 2);
          ctx.fillStyle = rgba(ACCENT, 0.9);
          ctx.fill();
        });

        // End effector reticle
        ctx.save();
        ctx.translate(endX, endY);
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(ACCENT_HOT, 0.82);
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = rgba(ACCENT_HOT, 1);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-20, 0);
        ctx.lineTo(-9, 0);
        ctx.moveTo(9, 0);
        ctx.lineTo(20, 0);
        ctx.moveTo(0, -20);
        ctx.lineTo(0, -9);
        ctx.moveTo(0, 9);
        ctx.lineTo(0, 20);
        ctx.strokeStyle = rgba(ACCENT_HOT, 0.7);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        // Crisp monospace telemetry readouts
        if (w >= 540) {
          ctx.save();
          ctx.font = '600 11px "Manrope", monospace';
          ctx.fillStyle = rgba(ACCENT, 0.88);
          var rx = Math.round(((endX - originX) / scale) * 1000) / 10;
          var ry = Math.round(((originY - endY) / scale) * 1000) / 10;
          var deg = Math.round((((shoulderAng * 180) / Math.PI + 360) % 360) * 10) / 10;
          ctx.fillText("X: " + rx.toFixed(1) + " mm", endX + 18, endY - 12);
          ctx.fillText("Y: " + ry.toFixed(1) + " mm", endX + 18, endY + 4);
          ctx.fillStyle = rgba(WHITE, 0.6);
          ctx.fillText("θ1 " + deg.toFixed(1) + "°", baseX - 60, baseY + 26);
          ctx.fillText("REV / SPM-CAD-04", w - 140, 96);
          ctx.fillStyle = rgba(ACCENT, 0.52);
          ctx.fillText("KINEMATIC ENVELOPE ACTIVE", w - 196, h - 22);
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

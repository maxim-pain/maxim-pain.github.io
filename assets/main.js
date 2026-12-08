/* Progressive enhancements for the static portfolio. Content and links remain
   usable without this file; no external libraries or network requests. */
(function () {
  "use strict";

  var root = document.documentElement;
  var colorPreference = window.matchMedia("(prefers-color-scheme: light)");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var motionButtons = document.querySelectorAll("[data-motion-toggle]");
  var themeButtons = document.querySelectorAll("[data-theme-toggle]");
  var stageMaps = document.querySelectorAll(".platform-map");
  var stageTimer = null;
  var stageAutoplayPaused = false;

  function stored(key) {
    try { return localStorage.getItem(key); } catch (error) { return null; }
  }

  function remember(key, value) {
    try { localStorage.setItem(key, value); } catch (error) { /* Optional storage. */ }
  }

  function watch(query, callback) {
    if (query.addEventListener) query.addEventListener("change", callback);
    else if (query.addListener) query.addListener(callback);
  }

  /* Follow the OS until a visitor explicitly chooses a theme. */
  var motionPreference = stored("motion");
  var savedTheme = stored("theme");
  if (savedTheme === "dark" || savedTheme === "light") root.dataset.theme = savedTheme;

  function currentTheme() {
    return root.dataset.theme || (colorPreference.matches ? "light" : "dark");
  }

  function updateThemeButtons() {
    var next = currentTheme() === "dark" ? "Light" : "Dark";
    themeButtons.forEach(function (button) {
      button.setAttribute("aria-label", "Switch to " + next.toLowerCase() + " theme");
      var label = button.querySelector("[data-theme-label]");
      if (label) label.textContent = next;
      var legacyIcon = button.querySelector("[data-theme-icon]");
      if (legacyIcon) legacyIcon.textContent = next === "Light" ? "☀" : "☾";
    });
  }

  themeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      remember("theme", next);
      updateThemeButtons();
    });
  });
  watch(colorPreference, updateThemeButtons);
  updateThemeButtons();

  /* Mobile navigation stays ordinary, visible navigation without JavaScript. */
  var header = document.querySelector(".site-header");
  var menuButton = document.querySelector("[data-menu-toggle]");
  var navigation = document.getElementById("primary-nav") || document.querySelector(".nav-links");

  function setMenu(open, restoreFocus) {
    if (!header || !menuButton || !navigation) return;
    header.dataset.menuOpen = open ? "true" : "false";
    menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    if (restoreFocus) menuButton.focus();
  }

  if (header && menuButton && navigation) {
    if (!navigation.id) navigation.id = "primary-nav";
    menuButton.setAttribute("aria-controls", navigation.id);
    setMenu(false, false);
    menuButton.addEventListener("click", function () {
      setMenu(header.dataset.menuOpen !== "true", false);
    });
    navigation.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false, false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && header.dataset.menuOpen === "true") {
        setMenu(false, true);
      }
    });
    watch(window.matchMedia("(min-width: 701px)"), function (event) {
      if (event.matches) setMenu(false, false);
    });
  }

  var here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(function (link) {
    if (link.getAttribute("href") === here) link.setAttribute("aria-current", "page");
  });

  /* Architecture stages are buttons with a readable static description. A
     manual selection stops autoplay but leaves other motion unaffected. */
  function activateStage(map, value) {
    var selected = null;
    map.querySelectorAll("[data-stage-button]").forEach(function (button) {
      var active = button.dataset.stageButton === value;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
      if (active) selected = button;
    });
    map.querySelectorAll("[data-stage]").forEach(function (node) {
      node.classList.toggle("is-active", node.dataset.stage === value);
    });
    if (selected) {
      map.dataset.activeStage = value;
      var description = map.querySelector("[data-stage-description]");
      if (description && selected.dataset.description) {
        description.textContent = selected.dataset.description;
      }
    }
  }

  function clearStageTimer() {
    if (stageTimer !== null) {
      window.clearInterval(stageTimer);
      stageTimer = null;
    }
  }

  function startStageTimer() {
    clearStageTimer();
    if (!stageMaps.length || stageAutoplayPaused || document.hidden ||
        reducedMotion.matches || root.dataset.motion === "paused") return;
    stageTimer = window.setInterval(function () {
      stageMaps.forEach(function (map) {
        var buttons = Array.prototype.slice.call(map.querySelectorAll("[data-stage-button]"));
        if (buttons.length < 2) return;
        var current = buttons.findIndex(function (button) {
          return button.dataset.stageButton === map.dataset.activeStage;
        });
        activateStage(map, buttons[(current + 1) % buttons.length].dataset.stageButton);
      });
    }, 2800);
  }

  stageMaps.forEach(function (map) {
    var buttons = map.querySelectorAll("[data-stage-button]");
    if (!buttons.length) return;
    buttons.forEach(function (button) { button.disabled = false; });
    var initial = map.querySelector("[data-stage-button].is-active") || buttons[0];
    activateStage(map, initial.dataset.stageButton);
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        stageAutoplayPaused = true;
        clearStageTimer();
        activateStage(map, button.dataset.stageButton);
      });
    });
  });

  /* A system reduced-motion preference always wins. Its automatic pause is
     not persisted as the visitor's own choice. */
  function applyMotion() {
    var paused = reducedMotion.matches || motionPreference === "paused";
    root.dataset.motion = paused ? "paused" : "running";
    motionButtons.forEach(function (button) {
      var text = reducedMotion.matches ? "Reduced motion" : paused ? "Resume motion" : "Pause motion";
      var label = button.querySelector("[data-motion-label]");
      if (label) label.textContent = text;
      button.setAttribute("aria-pressed", paused ? "true" : "false");
      button.disabled = reducedMotion.matches;
      button.setAttribute("aria-label", reducedMotion.matches ?
        "Motion is disabled by your system preference" : text);
    });
    if (paused) {
      clearStageTimer();
      document.querySelectorAll(".reveal").forEach(function (node) { node.classList.add("in"); });
    } else startStageTimer();
  }

  motionButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (reducedMotion.matches) return;
      motionPreference = root.dataset.motion === "paused" ? "running" : "paused";
      remember("motion", motionPreference);
      stageAutoplayPaused = false;
      applyMotion();
    });
  });
  watch(reducedMotion, applyMotion);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) clearStageTimer();
    else startStageTimer();
  });
  applyMotion();

  /* Clipboard failures keep the actual address readable and actionable. */
  document.querySelectorAll("[data-copy-email]").forEach(function (button) {
    button.addEventListener("click", async function () {
      var email = button.dataset.email || "";
      var status = document.querySelector("[data-copy-status]");
      if (status) {
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
      }
      try {
        if (!email || !navigator.clipboard || !navigator.clipboard.writeText) {
          throw new Error("Clipboard unavailable");
        }
        await navigator.clipboard.writeText(email);
        if (status) status.textContent = "Email address copied: " + email;
      } catch (error) {
        if (status) status.textContent = "Copy is unavailable. Select this address or use the email link: " + email;
      }
    });
  });

  document.querySelectorAll("[data-print]").forEach(function (button) {
    button.addEventListener("click", function () { window.print(); });
  });
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  /* Print the complete career, restoring disclosure state after printing. */
  var printDetails = [];
  window.addEventListener("beforeprint", function () {
    printDetails = Array.prototype.map.call(document.querySelectorAll("details"), function (detail) {
      var wasOpen = detail.open;
      detail.open = true;
      return { node: detail, open: wasOpen };
    });
  });
  window.addEventListener("afterprint", function () {
    printDetails.forEach(function (item) { item.node.open = item.open; });
    printDetails = [];
  });

  var reveals = document.querySelectorAll(".reveal");
  if (reducedMotion.matches || root.dataset.motion === "paused" || !("IntersectionObserver" in window)) {
    reveals.forEach(function (node) { node.classList.add("in"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    reveals.forEach(function (node) { observer.observe(node); });
  }

  /* Position-linked reading progress, updated once per animation frame. */
  var progress = document.querySelector(".reading-progress");
  if (progress) {
    var progressScheduled = false;
    function drawProgress() {
      var available = root.scrollHeight - root.clientHeight;
      var ratio = available > 0 ? Math.min(1, Math.max(0, window.scrollY / available)) : 0;
      progress.style.transform = "scaleX(" + ratio + ")";
      progressScheduled = false;
    }
    function scheduleProgress() {
      if (progressScheduled) return;
      progressScheduled = true;
      window.requestAnimationFrame(drawProgress);
    }
    window.addEventListener("scroll", scheduleProgress, { passive: true });
    window.addEventListener("resize", scheduleProgress);
    drawProgress();
  }
})();

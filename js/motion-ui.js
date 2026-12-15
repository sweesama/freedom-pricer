/**
 * 自由标价器 · Apple-Grade Motion & Tactile Interaction Controller
 * Based on:
 * - Emil Kowalski's apple-design / emil-design-eng / choreograph / interrupt-ui principles
 * - barvian/number-flow (<number-flow>) for spring odometer digits
 * - motiondivision/motion (MotionKit.animate / spring) for interruptible physics
 */
(function () {
  const MOTION = window.MotionKit || {};
  const REDUCED_MQ =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

  const SEGMENTED_SELECTORS = [
    ".nav-tabs",
    "#core-mode-switch",
    "#household-mode-group",
    "#housing-mode-group",
    "#rent-calc-mode-group",
    "#child-count-grid",
    "#child-stage-group",
    "#engine-grid",
    "#poster-style-tabs"
  ];

  let toastTimer = null;
  let toastPaused = false;
  let toastRemaining = 0;
  let toastDeadline = 0;
  let toastInitialized = false;
  let sheetsInitialized = false;
  let resizeBound = false;

  function prefersReducedMotion() {
    return Boolean(REDUCED_MQ && REDUCED_MQ.matches);
  }

  function hasMotion() {
    return typeof MOTION.animate === "function";
  }

  function hasNumberFlow() {
    return Boolean(window.customElements && window.customElements.get("number-flow"));
  }

  function haptic(ms = 6) {
    if (prefersReducedMotion()) return;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch (_) {
      // ignore unsupported/blocked vibration
    }
  }

  function stopAnim(anim) {
    if (!anim) return;
    try {
      if (typeof anim.stop === "function") anim.stop();
      else if (typeof anim.cancel === "function") anim.cancel();
    } catch (_) {
      // ignore
    }
  }

  function onAnimDone(anim, cb) {
    if (!anim) {
      cb();
      return;
    }
    const p = anim.finished || anim;
    if (p && typeof p.then === "function") {
      p.then(cb, cb);
    } else {
      cb();
    }
  }

  // =========================================================
  // 1. Sliding Spring Thumbs for All Segmented Controls
  // =========================================================
  function ensureSegmentedThumb(container) {
    if (!container) return null;
    container.classList.add("has-spring-thumb");
    let thumb = container.querySelector(":scope > .seg-spring-thumb");
    if (!thumb) {
      thumb = document.createElement("span");
      thumb.className = "seg-spring-thumb";
      thumb.setAttribute("aria-hidden", "true");
      container.insertBefore(thumb, container.firstChild);
    }
    if (!container.dataset.thumbObserverBound && typeof ResizeObserver === "function") {
      container.dataset.thumbObserverBound = "1";
      let prevW = container.offsetWidth;
      const ro = new ResizeObserver(() => {
        const curW = container.offsetWidth;
        if (curW > 0 && curW !== prevW) {
          prevW = curW;
          syncSegmentedThumb(container, true);
        } else if (curW > 0 && thumb.dataset.positioned !== "1") {
          prevW = curW;
          syncSegmentedThumb(container, true);
        }
      });
      ro.observe(container);
    }
    return thumb;
  }

  function syncSegmentedThumb(container, immediate = false) {
    if (!container) return;
    const thumb = ensureSegmentedThumb(container);
    if (!thumb) return;

    if (container.offsetWidth === 0) return;

    const activeBtn = container.querySelector(".active");
    if (!activeBtn || activeBtn.offsetWidth === 0) {
      stopAnim(thumb._thumbAnim);
      thumb._thumbAnim = null;
      if (immediate || prefersReducedMotion() || !hasMotion()) {
        thumb.style.opacity = "0";
      } else {
        thumb._thumbAnim = MOTION.animate(
          thumb,
          { opacity: 0 },
          { duration: 0.14, ease: [0.23, 1, 0.32, 1] }
        );
      }
      return;
    }

    const x = activeBtn.offsetLeft;
    const y = activeBtn.offsetTop;
    const w = activeBtn.offsetWidth;
    const h = activeBtn.offsetHeight;
    const targetTransform = `translate3d(${x}px, ${y}px, 0)`;

    const sameSpot =
      thumb.dataset.lastX === String(x) &&
      thumb.dataset.lastY === String(y) &&
      thumb.dataset.lastW === String(w) &&
      thumb.dataset.lastH === String(h) &&
      thumb.dataset.positioned === "1" &&
      thumb.style.opacity === "1";

    if (sameSpot) return;

    const prevW = thumb.dataset.lastW;
    const prevH = thumb.dataset.lastH;
    const sizeChanged = prevW !== String(w) || prevH !== String(h);

    thumb.dataset.lastX = String(x);
    thumb.dataset.lastY = String(y);
    thumb.dataset.lastW = String(w);
    thumb.dataset.lastH = String(h);

    const firstSnap = thumb.dataset.positioned !== "1";
    thumb.dataset.positioned = "1";

    if (immediate || firstSnap || prefersReducedMotion()) {
      stopAnim(thumb._thumbAnim);
      thumb._thumbAnim = null;
      thumb.style.transform = targetTransform;
      thumb.style.width = `${w}px`;
      thumb.style.height = `${h}px`;
      thumb.style.opacity = "1";
      return;
    }

    stopAnim(thumb._thumbAnim);
    if (hasMotion() && typeof MOTION.spring === "function") {
      thumb.style.opacity = "1";
      const props = { transform: targetTransform };
      if (sizeChanged) {
        props.width = `${w}px`;
        props.height = `${h}px`;
      }
      thumb._thumbAnim = MOTION.animate(thumb, props, {
        type: MOTION.spring,
        visualDuration: 0.26,
        bounce: 0.12
      });
    } else {
      thumb.style.transition = sizeChanged
        ? "transform 220ms cubic-bezier(0.32, 0.72, 0, 1), width 220ms cubic-bezier(0.32, 0.72, 0, 1), height 220ms cubic-bezier(0.32, 0.72, 0, 1), opacity 140ms ease"
        : "transform 220ms cubic-bezier(0.32, 0.72, 0, 1), opacity 140ms ease";
      thumb.style.transform = targetTransform;
      if (sizeChanged) {
        thumb.style.width = `${w}px`;
        thumb.style.height = `${h}px`;
      }
      thumb.style.opacity = "1";
    }
  }

  function syncSegmentedThumbsInside(rootEl, immediate = false) {
    if (!rootEl) return;
    SEGMENTED_SELECTORS.forEach((sel) => {
      if (typeof rootEl.matches === "function" && rootEl.matches(sel)) {
        syncSegmentedThumb(rootEl, immediate);
      }
      rootEl.querySelectorAll(sel).forEach((el) => syncSegmentedThumb(el, immediate));
    });
  }

  function syncAllSegmentedThumbs(immediate = false) {
    SEGMENTED_SELECTORS.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => syncSegmentedThumb(el, immediate));
    });
  }

  function initSegmentedControls() {
    SEGMENTED_SELECTORS.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        ensureSegmentedThumb(el);
        syncSegmentedThumb(el, true);
      });
    });

    if (!resizeBound) {
      resizeBound = true;
      let rafId = 0;
      window.addEventListener("resize", () => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => syncAllSegmentedThumbs(true));
      });
    }
  }

  // =========================================================
  // 2. Interruptible Disclosure Panels (Drawers & Accordions)
  // =========================================================
  function clearDisclosureStyles(el) {
    el.style.height = "";
    el.style.overflow = "";
    el.style.opacity = "";
    el.style.transform = "";
    el.style.contain = "";
  }

  function setDisclosure(el, isOpen, opts = {}) {
    if (!el) return;
    const open = Boolean(isOpen);
    const displayVal = opts.display || "block";
    const immediate = Boolean(opts.immediate);

    if (el.dataset.disclosureOpen === undefined) {
      const currentlyShown = getComputedStyle(el).display !== "none";
      if (immediate || prefersReducedMotion() || currentlyShown === open) {
        el.dataset.disclosureOpen = String(open);
        el.style.display = open ? displayVal : "none";
        clearDisclosureStyles(el);
        return;
      }
    }

    if (immediate || prefersReducedMotion()) {
      stopAnim(el._disclosureAnim);
      el._disclosureAnim = null;
      el.dataset.disclosureOpen = String(open);
      el.style.display = open ? displayVal : "none";
      clearDisclosureStyles(el);
      return;
    }

    if (el.dataset.disclosureOpen === String(open)) {
      return;
    }

    el.dataset.disclosureOpen = String(open);
    stopAnim(el._disclosureAnim);
    el._disclosureAnim = null;

    if (open) {
      const wasHidden = getComputedStyle(el).display === "none";
      const startH = wasHidden ? 0 : el.getBoundingClientRect().height;
      const startOpacity = wasHidden ? 0 : parseFloat(getComputedStyle(el).opacity) || 0;

      el.style.display = displayVal;
      el.style.height = "";
      el.style.overflow = "hidden";
      el.style.contain = "layout style";
      const targetH = el.scrollHeight;
      el.style.height = `${startH}px`;
      el.style.opacity = String(startOpacity);

      if (targetH <= 0) {
        clearDisclosureStyles(el);
        return;
      }

      if (hasMotion()) {
        const anim = MOTION.animate(
          el,
          {
            height: [`${startH}px`, `${targetH}px`],
            opacity: [startOpacity, 1]
          },
          {
            duration: 0.22,
            ease: [0.25, 1, 0.5, 1]
          }
        );
        el._disclosureAnim = anim;
        onAnimDone(anim, () => {
          if (el._disclosureAnim !== anim) return;
          el._disclosureAnim = null;
          if (el.dataset.disclosureOpen === "true") {
            clearDisclosureStyles(el);
            syncSegmentedThumbsInside(el, true);
          }
        });
      } else {
        clearDisclosureStyles(el);
        syncSegmentedThumbsInside(el, true);
      }
    } else {
      if (getComputedStyle(el).display === "none") {
        clearDisclosureStyles(el);
        return;
      }
      const startH = el.getBoundingClientRect().height;
      const startOpacity = parseFloat(getComputedStyle(el).opacity) || 1;
      el.style.overflow = "hidden";
      el.style.contain = "layout style";
      el.style.height = `${startH}px`;

      if (hasMotion() && startH > 0) {
        const anim = MOTION.animate(
          el,
          {
            height: [`${startH}px`, "0px"],
            opacity: [startOpacity, 0]
          },
          {
            duration: 0.16,
            ease: [0.23, 1, 0.32, 1]
          }
        );
        el._disclosureAnim = anim;
        onAnimDone(anim, () => {
          if (el._disclosureAnim !== anim) return;
          el._disclosureAnim = null;
          if (el.dataset.disclosureOpen === "false") {
            el.style.display = "none";
            clearDisclosureStyles(el);
          }
        });
      } else {
        el.style.display = "none";
        clearDisclosureStyles(el);
      }
    }
  }

  // =========================================================
  // 3. NumberFlow Spring Digits Wrapper
  // =========================================================
  function setPlainMetric(hostEl, text) {
    if (!hostEl) return;
    const existing = hostEl.querySelector("number-flow");
    if (existing) existing.remove();
    hostEl.dataset.numericValue = "";
    hostEl.textContent = text;
  }

  function setFlowMetric(hostEl, numericValue, opts = {}) {
    if (!hostEl) return;
    const val = Number(numericValue);
    if (!Number.isFinite(val)) return;

    const decimals = Number.isInteger(opts.decimals) ? opts.decimals : 1;
    const animate = opts.animate !== false && !prefersReducedMotion();
    const fromVal =
      opts.fromValue !== undefined && opts.fromValue !== null && Number.isFinite(Number(opts.fromValue))
        ? Number(opts.fromValue)
        : null;

    hostEl.dataset.numericValue = val.toFixed(decimals);

    if (!hasNumberFlow()) {
      hostEl.textContent = val.toFixed(decimals);
      return;
    }

    let nf = hostEl.querySelector("number-flow");
    const isFresh = !nf;

    if (!nf) {
      hostEl.textContent = "";
      nf = document.createElement("number-flow");
      nf.respectMotionPreference = true;
      if (MOTION.continuous) {
        nf.plugins = [MOTION.continuous];
      }
      nf.format = {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      };
      hostEl.appendChild(nf);
    } else if (
      !nf.format ||
      nf.format.minimumFractionDigits !== decimals ||
      nf.format.maximumFractionDigits !== decimals
    ) {
      nf.format = {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      };
    }

    if (isFresh && animate && fromVal !== null && Math.abs(val - fromVal) > 1e-6) {
      nf.animated = false;
      nf.update(fromVal);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!nf.isConnected) return;
          nf.animated = true;
          nf.update(val);
        });
      });
      return;
    }

    nf.animated = animate;
    nf.update(val);
  }

  // =========================================================
  // 4. Choreographed Result Entrance, Delta Pop & Crossfade
  // =========================================================
  function choreographResultStage(stageEl, mode, isFirstReveal) {
    if (!stageEl || prefersReducedMotion() || !hasMotion()) return;
    if (!isFirstReveal) return;

    stopAnim(stageEl._stageAnim);
    stageEl._stageAnim = MOTION.animate(
      stageEl,
      {
        opacity: [0, 1],
        transform: ["translateY(14px) scale(0.988)", "translateY(0px) scale(1)"]
      },
      {
        duration: 0.36,
        ease: [0.23, 1, 0.32, 1]
      }
    );

    const pane = stageEl.querySelector(mode === "runway" ? "#hero-pane-runway" : "#hero-pane-target");
    if (!pane) return;

    const verdict = pane.querySelector(".hero-verdict-line");
    const visual = pane.querySelector(mode === "runway" ? ".freedom-ruler" : ".prop-bar");

    if (verdict) {
      stopAnim(verdict._choreoAnim);
      verdict._choreoAnim = MOTION.animate(
        verdict,
        { opacity: [0, 1], transform: ["translateY(5px)", "translateY(0px)"] },
        { duration: 0.28, delay: 0.045, ease: [0.23, 1, 0.32, 1] }
      );
    }

    if (visual) {
      stopAnim(visual._choreoAnim);
      visual._choreoAnim = MOTION.animate(
        visual,
        { opacity: [0, 1], transform: ["translateY(4px)", "translateY(0px)"] },
        { duration: 0.28, delay: 0.085, ease: [0.23, 1, 0.32, 1] }
      );
    }
  }

  function popDeltaBadge(el) {
    if (!el || prefersReducedMotion() || !hasMotion()) return;
    stopAnim(el._deltaAnim);
    if (typeof MOTION.spring === "function") {
      el._deltaAnim = MOTION.animate(
        el,
        {
          opacity: [0, 1],
          transform: ["scale(0.92) translateY(3px)", "scale(1) translateY(0px)"]
        },
        {
          type: MOTION.spring,
          visualDuration: 0.3,
          bounce: 0.22
        }
      );
    }
  }

  function crossfadeElement(el) {
    if (!el || prefersReducedMotion() || !hasMotion()) return;
    stopAnim(el._xfadeAnim);
    el._xfadeAnim = MOTION.animate(
      el,
      {
        opacity: [0.68, 1],
        transform: ["scale(0.992)", "scale(1)"]
      },
      {
        duration: 0.18,
        ease: [0.23, 1, 0.32, 1]
      }
    );
  }

  // =========================================================
  // 5. Vaul-Inspired Mobile Bottom Sheets & Background Depth
  // =========================================================
  function rubberband(overshoot, dimension = 220, constant = 0.28) {
    return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
  }

  function syncSheetBodyState() {
    const anyOpen = Boolean(document.querySelector(".modal-overlay.open"));
    document.body.classList.toggle("has-open-sheet", anyOpen);
  }

  function ensureSheetScrim(overlay) {
    if (!overlay) return null;
    let scrim = overlay.querySelector(".modal-scrim");
    if (!scrim) {
      scrim = document.createElement("div");
      scrim.className = "modal-scrim";
      scrim.setAttribute("aria-hidden", "true");
      overlay.insertBefore(scrim, overlay.firstChild);
    }
    return scrim;
  }

  function openModal(modalEl) {
    if (!modalEl) return;
    const scrim = ensureSheetScrim(modalEl);
    if (scrim) {
      scrim.style.transition = "";
      scrim.style.opacity = "";
    }
    const dialog = modalEl.querySelector(".sheet-dialog");
    if (dialog) {
      stopAnim(dialog._sheetSnapAnim);
      dialog._sheetSnapAnim = null;
      dialog.classList.remove("is-dragging");
      dialog.style.transform = "";
      dialog.style.transition = "";
    }
    modalEl.style.backgroundColor = "";
    modalEl.classList.add("open");
    syncSheetBodyState();
    if (modalEl.querySelector(SEGMENTED_SELECTORS.join(","))) {
      requestAnimationFrame(() => {
        syncSegmentedThumbsInside(modalEl, true);
      });
    }
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    const scrim = modalEl.querySelector(".modal-scrim");
    if (scrim) {
      scrim.style.transition = "";
      scrim.style.opacity = "";
    }
    const dialog = modalEl.querySelector(".sheet-dialog");
    if (dialog) {
      stopAnim(dialog._sheetSnapAnim);
      dialog._sheetSnapAnim = null;
      dialog.classList.remove("is-dragging");
      dialog.style.transform = "";
      dialog.style.transition = "";
    }
    modalEl.style.backgroundColor = "";
    modalEl.classList.remove("open");
    syncSheetBodyState();
  }

  function initVaulSheets() {
    if (sheetsInitialized) return;
    sheetsInitialized = true;

    const overlays = document.querySelectorAll(".modal-overlay");
    overlays.forEach((overlay) => {
      if (typeof MutationObserver === "function") {
        const mo = new MutationObserver(() => syncSheetBodyState());
        mo.observe(overlay, { attributes: true, attributeFilter: ["class"] });
      }

      const scrim = ensureSheetScrim(overlay);
      const dialog = overlay.querySelector(".sheet-dialog");
      if (!dialog) return;

      if (!dialog.querySelector(".sheet-drag-handle")) {
        const handle = document.createElement("div");
        handle.className = "sheet-drag-handle";
        handle.setAttribute("aria-hidden", "true");
        dialog.insertBefore(handle, dialog.firstChild);
      }

      let pointerId = null;
      let startX = 0;
      let startY = 0;
      let startTime = 0;
      let lastY = 0;
      let lastTime = 0;
      let dragging = false;
      let decided = false;

      dialog.addEventListener("pointerdown", (e) => {
        if (window.innerWidth > 760) return;
        if (!overlay.classList.contains("open")) return;
        if (pointerId !== null) return;
        if (e.button !== 0 && e.pointerType === "mouse") return;

        const isHandle = Boolean(e.target.closest(".sheet-drag-handle"));
        if (!isHandle && dialog.scrollTop > 0) return;
        if (!isHandle && e.target.closest("button, a, input, select, textarea, label")) return;

        pointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        lastY = e.clientY;
        startTime = performance.now();
        lastTime = startTime;
        dragging = false;
        decided = false;
      });

      dialog.addEventListener("pointermove", (e) => {
        if (e.pointerId !== pointerId) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        if (!decided) {
          if (Math.hypot(dx, dy) < 8) return;
          if (Math.abs(dy) > Math.abs(dx) && (dy > 0 || dialog.scrollTop <= 0)) {
            decided = true;
            dragging = true;
            stopAnim(dialog._sheetSnapAnim);
            dialog._sheetSnapAnim = null;
            dialog.classList.add("is-dragging");
            dialog.style.transition = "none";
            if (scrim) scrim.style.transition = "none";
            try {
              dialog.setPointerCapture(e.pointerId);
            } catch (_) {
              // ignore
            }
          } else {
            pointerId = null;
            return;
          }
        }

        if (!dragging) return;
        lastY = e.clientY;
        lastTime = performance.now();

        const appliedY = dy >= 0 ? dy : rubberband(dy, 220, 0.26);
        dialog.style.transform = `translate3d(0, ${appliedY.toFixed(1)}px, 0)`;

        if (scrim) {
          if (dy > 0) {
            const scrimAlpha = Math.max(0.15, 1 - dy / 420);
            scrim.style.opacity = scrimAlpha.toFixed(3);
          } else {
            scrim.style.opacity = "1";
          }
        }
      });

      const finishDrag = (e) => {
        if (e.pointerId !== pointerId) return;
        const wasDragging = dragging;
        const dy = e.clientY - startY;
        const dt = Math.max(16, performance.now() - Math.max(startTime, lastTime - 48));
        const vel = (e.clientY - lastY) / dt;
        const overallVel = dy / Math.max(16, performance.now() - startTime);

        pointerId = null;
        dragging = false;
        decided = false;

        if (!wasDragging) return;
        try {
          if (dialog.hasPointerCapture(e.pointerId)) {
            dialog.releasePointerCapture(e.pointerId);
          }
        } catch (_) {
          // ignore
        }

        const shouldDismiss = dy > 90 || overallVel > 0.42 || vel > 0.55;
        if (shouldDismiss) {
          haptic(8);
          const curY = Math.max(0, dy);
          const endY = Math.max(dialog.offsetHeight || 360, 320) + 28;
          if (!prefersReducedMotion() && hasMotion()) {
            const speed = Math.max(0.75, Math.abs(vel), Math.abs(overallVel));
            const dur = Math.max(0.14, Math.min(0.24, (endY - curY) / (speed * 1000)));
            if (scrim) {
              scrim.style.transition = `opacity ${Math.round(dur * 1000)}ms cubic-bezier(0.23, 1, 0.32, 1)`;
              scrim.style.opacity = "0";
            }
            const anim = MOTION.animate(
              dialog,
              { transform: [`translate3d(0, ${curY.toFixed(1)}px, 0)`, `translate3d(0, ${Math.ceil(endY)}px, 0)`] },
              { duration: dur, ease: [0.32, 0.72, 0, 1] }
            );
            dialog._sheetSnapAnim = anim;
            onAnimDone(anim, () => {
              if (dialog._sheetSnapAnim !== anim) return;
              dialog._sheetSnapAnim = null;
              closeModal(overlay);
            });
            return;
          }
          closeModal(overlay);
          return;
        }

        if (scrim) {
          scrim.style.transition = "opacity 220ms cubic-bezier(0.23, 1, 0.32, 1)";
          scrim.style.opacity = "";
        }
        if (!prefersReducedMotion() && hasMotion() && typeof MOTION.spring === "function") {
          const curY = dy >= 0 ? dy : rubberband(dy, 220, 0.26);
          const anim = MOTION.animate(
            dialog,
            { transform: [`translate3d(0, ${curY.toFixed(1)}px, 0)`, "translate3d(0, 0px, 0)"] },
            { type: MOTION.spring, visualDuration: 0.28, bounce: 0.1 }
          );
          dialog._sheetSnapAnim = anim;
          onAnimDone(anim, () => {
            if (dialog._sheetSnapAnim !== anim) return;
            dialog._sheetSnapAnim = null;
            dialog.classList.remove("is-dragging");
            dialog.style.transition = "";
            dialog.style.transform = "";
            if (scrim) scrim.style.transition = "";
          });
        } else {
          dialog.classList.remove("is-dragging");
          dialog.style.transition = "";
          dialog.style.transform = "";
          if (scrim) scrim.style.transition = "";
        }
      };

      dialog.addEventListener("pointerup", finishDrag);
      dialog.addEventListener("pointercancel", finishDrag);
    });

    syncSheetBodyState();
  }

  // =========================================================
  // 6. Sonner-Inspired Toast (Hover Pause + Click Dismiss)
  // =========================================================
  function hideToastNow() {
    const el = document.getElementById("toast-banner");
    if (!el) return;
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    toastPaused = false;
    toastRemaining = 0;
    el.classList.remove("show");
  }

  function scheduleToastHide(ms) {
    if (toastTimer) clearTimeout(toastTimer);
    toastRemaining = ms;
    toastDeadline = performance.now() + ms;
    toastTimer = setTimeout(hideToastNow, ms);
  }

  function initToastInteractions() {
    if (toastInitialized) return;
    const el = document.getElementById("toast-banner");
    if (!el) return;
    toastInitialized = true;

    el.addEventListener("pointerenter", () => {
      if (!el.classList.contains("show") || toastPaused) return;
      toastPaused = true;
      if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }
      toastRemaining = Math.max(400, toastDeadline - performance.now());
    });

    el.addEventListener("pointerleave", () => {
      if (!el.classList.contains("show") || !toastPaused) return;
      toastPaused = false;
      scheduleToastHide(toastRemaining || 1400);
    });

    el.addEventListener("click", hideToastNow);
  }

  function showToast(message, duration = 2600) {
    const el = document.getElementById("toast-banner");
    if (!el) return;
    initToastInteractions();
    el.textContent = message;
    el.classList.add("show");
    toastPaused = false;
    scheduleToastHide(duration);
  }

  // =========================================================
  // 7. Whole-Product Apple Craft Extensions
  // =========================================================
  let stickyBound = false;
  let sliderBubblesBound = false;
  let propCouplingBound = false;

  function initStickyHeader() {
    if (stickyBound) return;
    stickyBound = true;
    const header = document.querySelector(".app-header");
    if (!header) return;
    const sync = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    };
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  function formatSliderBubbleText(slider) {
    const val = Number(slider.value);
    switch (slider.id) {
      case "slider-savings":
      case "slider-house-price":
      case "slider-medical":
        return `${val} 万`;
      case "slider-expense":
      case "slider-rent":
        return `¥${Math.round(val).toLocaleString()}/月`;
      case "slider-child-cost":
      case "slider-child-marriage":
        return `${val} 万/孩`;
      case "slider-current-age":
      case "slider-life-exp":
        return `${val} 岁`;
      case "slider-custom-nom":
      case "slider-custom-inf":
        return `${val.toFixed(1)}%`;
      default:
        return String(val);
    }
  }

  function initSliderBubbles() {
    if (sliderBubblesBound || !document.body) return;
    sliderBubblesBound = true;

    const bubble = document.createElement("div");
    bubble.className = "slider-live-bubble tabular-nums";
    bubble.setAttribute("aria-hidden", "true");
    document.body.appendChild(bubble);

    let activeSlider = null;
    let cachedRect = null;
    let hideTimer = null;

    const positionBubble = (slider) => {
      if (!slider) return;
      const min = parseFloat(slider.min) || 0;
      const max = parseFloat(slider.max) || 100;
      const val = parseFloat(slider.value) || 0;
      const pct = max > min ? Math.max(0, Math.min(1, (val - min) / (max - min))) : 0;
      const rect = cachedRect || slider.getBoundingClientRect();
      if (rect.width <= 0) return;

      const thumbX = rect.left + 10.5 + pct * Math.max(0, rect.width - 21);
      const clampedX = Math.max(40, Math.min(window.innerWidth - 40, thumbX));
      const thumbY = Math.max(42, rect.top - 10);

      bubble.textContent = formatSliderBubbleText(slider);
      bubble.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${thumbY.toFixed(1)}px, 0) translate(-50%, -100%)`;
      bubble.classList.add("visible");
    };

    const hideBubble = () => {
      activeSlider = null;
      cachedRect = null;
      bubble.classList.remove("visible");
    };

    const invalidateRect = () => {
      cachedRect = null;
    };

    window.addEventListener("scroll", invalidateRect, { passive: true });
    window.addEventListener("resize", invalidateRect, { passive: true });

    document.addEventListener("pointerdown", (e) => {
      const slider = e.target.closest(".clean-slider");
      if (!slider) return;
      if (hideTimer) clearTimeout(hideTimer);
      activeSlider = slider;
      cachedRect = slider.getBoundingClientRect();
      positionBubble(slider);
    });

    document.addEventListener("input", (e) => {
      const slider = e.target.closest(".clean-slider");
      if (!slider) return;
      if (hideTimer) clearTimeout(hideTimer);
      if (activeSlider !== slider || !cachedRect) {
        cachedRect = slider.getBoundingClientRect();
      }
      activeSlider = slider;
      positionBubble(slider);
    });

    const scheduleFade = () => {
      if (!activeSlider) return;
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(hideBubble, 140);
    };

    document.addEventListener("pointerup", scheduleFade);
    document.addEventListener("pointercancel", hideBubble);
    document.addEventListener(
      "blur",
      (e) => {
        if (e.target && e.target === activeSlider) hideBubble();
      },
      true
    );
  }

  function animateTabPane(paneEl, direction = 1) {
    if (!paneEl || prefersReducedMotion() || !hasMotion()) return;
    stopAnim(paneEl._paneAnim);
    const offset = direction >= 0 ? 14 : -14;
    const anim = MOTION.animate(
      paneEl,
      {
        opacity: [0, 1],
        transform: [`translate3d(${offset}px, 0, 0)`, "translate3d(0px, 0, 0)"]
      },
      {
        duration: 0.24,
        ease: [0.23, 1, 0.32, 1]
      }
    );
    paneEl._paneAnim = anim;
    onAnimDone(anim, () => {
      if (paneEl._paneAnim !== anim) return;
      paneEl._paneAnim = null;
      paneEl.style.transform = "";
      paneEl.style.opacity = "";
    });
  }

  function animateStaggerList(container, itemSelector, maxItems = 10) {
    if (!container || prefersReducedMotion() || !hasMotion()) return;
    const items = Array.from(container.querySelectorAll(itemSelector)).slice(0, maxItems);
    if (!items.length) return;
    const delays = [0, 0.028, 0.052, 0.074, 0.092, 0.108, 0.122, 0.134, 0.144, 0.152];
    items.forEach((item, idx) => {
      stopAnim(item._staggerAnim);
      const delay = delays[Math.min(idx, delays.length - 1)];
      const anim = MOTION.animate(
        item,
        {
          opacity: [0, 1],
          transform: ["translate3d(0, 6px, 0)", "translate3d(0, 0px, 0)"]
        },
        {
          duration: 0.22,
          delay,
          ease: [0.23, 1, 0.32, 1]
        }
      );
      item._staggerAnim = anim;
      onAnimDone(anim, () => {
        if (item._staggerAnim !== anim) return;
        item._staggerAnim = null;
        item.style.transform = "";
        item.style.opacity = "";
      });
    });
  }

  function animatePopover(el, isOpen) {
    if (!el) return;
    stopAnim(el._popoverAnim);
    el._popoverAnim = null;

    if (!isOpen) {
      el.style.display = "none";
      el.style.transform = "";
      el.style.opacity = "";
      return;
    }

    const wasHidden = getComputedStyle(el).display === "none";
    el.style.display = "block";
    if (!wasHidden || prefersReducedMotion() || !hasMotion()) return;

    const anim = MOTION.animate(
      el,
      {
        opacity: [0, 1],
        transform: ["translate3d(0, -4px, 0) scale(0.98)", "translate3d(0, 0px, 0) scale(1)"]
      },
      {
        duration: 0.16,
        ease: [0.23, 1, 0.32, 1]
      }
    );
    el._popoverAnim = anim;
    onAnimDone(anim, () => {
      if (el._popoverAnim !== anim) return;
      el._popoverAnim = null;
      el.style.transform = "";
      el.style.opacity = "";
    });
  }

  function pulseElement(el) {
    if (!el || prefersReducedMotion() || !hasMotion()) return;
    stopAnim(el._pulseAnim);
    const anim = MOTION.animate(
      el,
      { transform: ["scale(1)", "scale(1.03)", "scale(1)"] },
      { duration: 0.18, ease: [0.23, 1, 0.32, 1] }
    );
    el._pulseAnim = anim;
    onAnimDone(anim, () => {
      if (el._pulseAnim !== anim) return;
      el._pulseAnim = null;
      el.style.transform = "";
    });
  }

  function initPropBarCoupling() {
    if (propCouplingBound) return;
    const legend = document.getElementById("res-prop-legend");
    const bar = document.getElementById("res-prop-bar");
    if (!legend || !bar) return;
    propCouplingBound = true;

    const setHoverSeg = (idx) => {
      if (idx === null || idx === undefined || idx === "") {
        bar.classList.remove("has-hover");
        bar.querySelectorAll(".prop-seg.is-highlighted").forEach((s) => s.classList.remove("is-highlighted"));
        return;
      }
      const target = bar.querySelector(`.prop-seg[data-seg-idx="${idx}"]`);
      if (!target) return;
      bar.classList.add("has-hover");
      bar.querySelectorAll(".prop-seg").forEach((s) => {
        s.classList.toggle("is-highlighted", s === target);
      });
    };

    legend.addEventListener("pointerover", (e) => {
      const cell = e.target.closest("[data-seg-idx]");
      if (cell) setHoverSeg(cell.dataset.segIdx);
    });
    legend.addEventListener("pointerleave", () => setHoverSeg(null));
    legend.addEventListener("focusin", (e) => {
      const cell = e.target.closest("[data-seg-idx]");
      if (cell) setHoverSeg(cell.dataset.segIdx);
    });
    legend.addEventListener("focusout", (e) => {
      if (!legend.contains(e.relatedTarget)) setHoverSeg(null);
    });
  }

  function initPosterCardTilt(areaEl) {
    if (!areaEl || areaEl.dataset.tiltBound === "1") return;
    if (
      prefersReducedMotion() ||
      typeof window.matchMedia !== "function" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    areaEl.dataset.tiltBound = "1";
    let cachedRect = null;

    areaEl.addEventListener("pointerenter", () => {
      cachedRect = areaEl.getBoundingClientRect();
    });

    areaEl.addEventListener("pointermove", (e) => {
      if (prefersReducedMotion()) return;
      const card = areaEl.firstElementChild;
      if (!card) return;
      const rect = cachedRect || areaEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      const rotY = Math.max(-3, Math.min(3, nx * 2.6));
      const rotX = Math.max(-3, Math.min(3, -ny * 2.4));
      stopAnim(card._tiltAnim);
      card._tiltAnim = null;
      card.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    });

    areaEl.addEventListener("pointerleave", () => {
      cachedRect = null;
      const card = areaEl.firstElementChild;
      if (!card) return;
      stopAnim(card._tiltAnim);
      if (hasMotion() && typeof MOTION.spring === "function" && !prefersReducedMotion()) {
        const anim = MOTION.animate(
          card,
          { transform: "rotateX(0deg) rotateY(0deg)" },
          { type: MOTION.spring, visualDuration: 0.35, bounce: 0.15 }
        );
        card._tiltAnim = anim;
        onAnimDone(anim, () => {
          if (card._tiltAnim !== anim) return;
          card._tiltAnim = null;
          card.style.transform = "";
        });
      } else {
        card.style.transform = "";
      }
    });
  }

  // =========================================================
  // 8. Public API
  // =========================================================
  function init() {
    initSegmentedControls();
    initVaulSheets();
    initToastInteractions();
    initStickyHeader();
    initSliderBubbles();
    initPropBarCoupling();
    initPosterCardTilt(document.getElementById("receipt-render-area"));
  }

  window.MotionUI = {
    init,
    haptic,
    prefersReducedMotion,
    hasNumberFlow,
    setFlowMetric,
    setPlainMetric,
    setDisclosure,
    syncSegmentedThumb,
    syncAllSegmentedThumbs,
    choreographResultStage,
    popDeltaBadge,
    crossfadeElement,
    animateTabPane,
    animateStaggerList,
    animatePopover,
    pulseElement,
    openModal,
    closeModal,
    showToast
  };
})();

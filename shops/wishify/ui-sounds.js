// WISHIFY by Tran Thanh Tam. Written with AI assistance (Claude) for code, mathematics and physics;
// all AI output was reviewed and edited by Tran Thanh Tam.
"use strict";

// Interface sounds: a hover tink, a press bubble, confirm bells and open/close sparkles.
(() => {
  const fx = wishEffects;
  const pressable = "button, a.pill, a.street-link";
  const hoverable = ".pill, .icon-button, #close-info, #close-entry, .portrait-print, .reconsider, .finish-street, .skip-intro";
  const ownSound = ".perfume, .dream-stage, #show-full-text, #sound";
  const confirms = "#allow-camera, #orb-only, #double, #extend-play, #break-loop, .save-print";
  const opens = "#about, .portrait-print";
  const closes = "#close-info, #close-entry, #close-print";
  const toggles = "#menu-toggle, #search-toggle";
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");

  const unavailable = el => el.disabled || el.getAttribute("aria-disabled") === "true" || !!el.closest("[inert]");

  function onHover(event) {
    if (event.pointerType !== "mouse" || !mouse.matches) return;
    const el = event.target.closest?.(hoverable);
    if (!el || el.contains(event.relatedTarget) || el.matches(ownSound) || unavailable(el)) return;
    fx.ui("hover");
  }

  // Runs after each button's own handler, so panel state is already updated.
  function onClick(event) {
    const el = event.target.closest?.(pressable);
    if (!el || el.matches(ownSound)) return;
    if (el.id === "purchase") return fx.ui(document.querySelector("#entry")?.open ? "open" : "click");
    if (el.id === "close-info") return; // the guide's close event below covers it
    if (!unavailable(el)) fx.ui(pressSound(el));
  }

  function pressSound(el) {
    if (el.matches(closes)) return "close";
    if (el.matches(opens)) return "open";
    if (el.matches(toggles)) return el.getAttribute("aria-expanded") === "true" ? "open" : "close";
    return el.matches(confirms) ? "confirm" : "click";
  }

  document.addEventListener("pointerover", onHover);
  document.addEventListener("click", onClick);
  // Esc, the close button and a click outside all close the guide.
  document.querySelector("#wish-info")?.addEventListener("close", () => fx.ui("close"));
  // Leaving the claim panel with Esc goes back to the shop.
  document.querySelector("#entry")?.addEventListener("cancel", () => fx.ui("close"));
  document.querySelector("#portrait-view")?.addEventListener("cancel", () => fx.ui("close"));
})();

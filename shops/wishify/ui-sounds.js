"use strict";

// Interface sounds for every button in the shop, temple and receipt.
// A glass tink on hover (mouse only), a bubble on an ordinary press, two bells
// for a choice that moves you on, and a sparkle that rises when a panel opens
// and falls when it closes. Bottles, Purchase, the orb and the sound switch
// keep their own sounds (effects.js).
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

  document.addEventListener("pointerover", event => {
    if (event.pointerType !== "mouse" || !mouse.matches) return;
    const el = event.target.closest?.(hoverable);
    if (!el || el.contains(event.relatedTarget) || el.matches(ownSound) || unavailable(el)) return;
    fx.ui("hover");
  });

  // This runs after each button's own handler, so panels have already
  // opened or closed when the sound is chosen.
  document.addEventListener("click", event => {
    const el = event.target.closest?.(pressable);
    if (!el || el.matches(ownSound)) return;
    if (el.id === "purchase") return fx.ui(document.querySelector("#entry")?.open ? "open" : "click");
    if (el.id === "close-info") return; // the guide's close event below covers it
    if (unavailable(el)) return;
    if (el.matches(closes)) return fx.ui("close");
    if (el.matches(opens)) return fx.ui("open");
    if (el.matches(toggles)) return fx.ui(el.getAttribute("aria-expanded") === "true" ? "open" : "close");
    if (el.matches(confirms)) return fx.ui("confirm");
    fx.ui("click");
  });

  // Esc, the close button and a click outside all close the guide.
  document.querySelector("#wish-info")?.addEventListener("close", () => fx.ui("close"));
  // Leaving the claim panel with Esc goes back to the shop.
  document.querySelector("#entry")?.addEventListener("cancel", () => fx.ui("close"));
  document.querySelector("#portrait-view")?.addEventListener("cancel", () => fx.ui("close"));
})();

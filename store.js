// Steel Sirens store page mock-up: the trailer, the screenshot strip and viewer, the parallax, and a Wishlist
// button that does nothing (but say so). Plain script, no libraries, works from file://.
(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // The trailer: a big play button over the poster; the native controls once it plays.
  const video = document.getElementById("trailer");
  const player = video && video.closest(".player");
  const play = document.querySelector("[data-play]");
  if (video && play) {
    // The native controls (there for anyone without script) wait under the big button until the trailer plays.
    video.controls = false;
    const playing = (on) => { player.classList.toggle("playing", on); video.controls = on; };
    const start = () => {
      playing(true);
      video.play().catch(() => playing(false));
      video.focus();
    };
    play.addEventListener("click", start);
    video.addEventListener("click", () => { if (!player.classList.contains("playing")) start(); });
    video.addEventListener("play", () => playing(true));
    video.addEventListener("ended", () => playing(false));
  }

  // The screenshot strip: arrows scroll it a page at a time; they hide at either end.
  const strip = document.getElementById("strip");
  const navs = document.querySelectorAll("[data-strip]");
  const updateNav = () => {
    if (!strip) return;
    const max = strip.scrollWidth - strip.clientWidth - 2;
    navs.forEach((b) => { b.disabled = b.dataset.strip === "-1" ? strip.scrollLeft <= 2 : strip.scrollLeft >= max; });
  };
  navs.forEach((b) => b.addEventListener("click", () => {
    strip.scrollBy({ left: Number(b.dataset.strip) * strip.clientWidth * 0.8, behavior: reduce.matches ? "auto" : "smooth" });
  }));
  if (strip) {
    strip.addEventListener("scroll", updateNav, { passive: true });
    window.addEventListener("resize", updateNav);
    updateNav();
  }

  // The viewer: full-size screenshots, arrows and keys to move, swipe on a phone, Esc to close.
  const box = document.getElementById("lightbox");
  const img = document.getElementById("lb-img");
  const cap = document.getElementById("lb-cap");
  const thumbs = Array.from(document.querySelectorAll("[data-shot]"));
  let current = 0;
  const show = (i) => {
    current = (i + thumbs.length) % thumbs.length;
    const t = thumbs[current].querySelector("img");
    const full = t.currentSrc.replace(/-(640|1280)\.(webp|jpg)$/, "-1920.$2");
    img.src = full;
    img.alt = t.alt;
    cap.textContent = `${current + 1} / ${thumbs.length}: ${t.alt}`;
  };
  thumbs.forEach((t, i) => t.addEventListener("click", () => {
    show(i);
    if (typeof box.showModal === "function") box.showModal(); else box.setAttribute("open", "");
  }));
  document.querySelectorAll("[data-lb]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); show(current + Number(b.dataset.lb)); }));
  const close = () => { if (box.open) box.close(); };
  document.querySelector("[data-lb-close]")?.addEventListener("click", close);
  box?.addEventListener("click", (e) => { if (e.target === box) close(); });
  box?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "ArrowLeft") show(current - 1);
  });
  let touchX = null;
  box?.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  box?.addEventListener("touchend", (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  // Wishlist: a button that does nothing, honestly. Each press gets a new excuse.
  const toast = document.querySelector(".toast");
  const lines = [
    "Your wish has been received. It is important to us. Please hold.",
    "Wish queued. You are wisher number 4,006.",
    "This is a mock-up: the button does nothing. The robots appreciate the gesture.",
    "Wish escalated to the Department of Automated Mercy. Estimated response: eventually.",
    "Wish denied by the lowest bidder. Try again in March.",
  ];
  let said = 0;
  let timer = 0;
  const say = (text) => {
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { toast.hidden = true; }, 3800);
  };
  const wishes = document.querySelectorAll("[data-wish]");
  wishes.forEach((b) => b.addEventListener("click", () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    wishes.forEach((w) => {
      w.setAttribute("aria-pressed", String(on));
      const label = w.querySelector("[data-wish-label]");
      if (label) label.textContent = on ? "On your wishlist" : (w.classList.contains("btn-big") ? "Add to your wishlist" : "Wishlist");
    });
    say(on ? lines[said++ % lines.length] : "Removed. The robots will try not to take it personally.");
  }));
  document.querySelectorAll("[data-follow]").forEach((b) => b.addEventListener("click", () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", String(on));
    b.textContent = on ? "Following" : "Follow";
    say(on ? "Following. You will be notified when help arrives." : "Unfollowed. Help will still arrive. Probably.");
  }));

  // On a phone: the wishlist bar slides up once the title row's buttons have scrolled away.
  const bar = document.querySelector(".wishbar");
  const row = document.querySelector(".title-actions");
  if (bar && row && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      const past = !e.isIntersecting && e.boundingClientRect.top < 0;
      bar.classList.toggle("on", past);
      bar.setAttribute("aria-hidden", String(!past));
      bar.querySelectorAll("button").forEach((b) => { b.tabIndex = past ? 0 : -1; });
    }).observe(row);
    bar.querySelectorAll("button").forEach((b) => { b.tabIndex = -1; });
  }

  // A little parallax on the hero, unless less motion is asked for.
  const bg = document.querySelector(".hero-bg");
  if (bg) {
    let ticking = false;
    const move = () => {
      ticking = false;
      if (reduce.matches) { bg.style.transform = ""; return; }
      const y = Math.min(window.scrollY, 800);
      bg.style.transform = `translate3d(0, ${y * 0.25}px, 0) scale(1.04)`;
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(move); } }, { passive: true });
    move();
  }
})();

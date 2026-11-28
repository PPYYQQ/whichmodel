for (const carousel of document.querySelectorAll("[data-carousel]")) {
  const slides = [...carousel.querySelectorAll(".slide")];
  const controls = carousel.querySelector(".carousel-controls");
  const status = controls.querySelector("[role='status']");
  const toggle = controls.querySelector("[data-autoplay-toggle]");
  let active = 0;
  let resetAutoplay = () => {};

  function move(step, automatic = false) {
    slides[active].hidden = true;
    active = (active + step + slides.length) % slides.length;
    slides[active].hidden = false;
    status.setAttribute("aria-live", automatic ? "off" : "polite");
    status.textContent = `${active + 1} / ${slides.length}`;
    resetAutoplay();
  }

  for (const button of controls.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => move(Number(button.dataset.step)));
  }
  controls.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  controls.hidden = false;

  if (toggle) {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const canHover = matchMedia("(hover: hover)");
    let playing = !reducedMotion.matches;
    let visible = false;
    let timer;

    function updateToggle() {
      toggle.textContent = playing ? "❚❚" : "▶";
      toggle.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
    }

    resetAutoplay = () => {
      clearTimeout(timer);
      const hovered = canHover.matches && carousel.matches(":hover");
      const keyboardFocus = controls.querySelector("[data-step]:focus-visible");
      if (playing && visible && !document.hidden && !hovered && !keyboardFocus) {
        timer = setTimeout(() => move(1, true), Number(carousel.dataset.autoplay));
      }
    };

    toggle.addEventListener("click", () => {
      playing = !playing;
      updateToggle();
      resetAutoplay();
    });
    reducedMotion.addEventListener("change", () => {
      playing = !reducedMotion.matches;
      updateToggle();
      resetAutoplay();
    });
    carousel.addEventListener("mouseenter", resetAutoplay);
    carousel.addEventListener("mouseleave", resetAutoplay);
    carousel.addEventListener("focusin", resetAutoplay);
    carousel.addEventListener("focusout", () => queueMicrotask(resetAutoplay));
    document.addEventListener("visibilitychange", resetAutoplay);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resetAutoplay();
    }).observe(carousel);
    updateToggle();
  }
}

const overviewMotion = document.querySelector("[data-overview-motion]");
const overviewPlay = document.querySelector("[data-overview-play]");
const overviewMotionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const overviewObserver = new IntersectionObserver(([entry]) => {
  if (entry.intersectionRatio < 0.45 || overviewMotionPreference.matches) return;
  overviewObserver.disconnect();
  overviewMotion.play().catch(() => {});
}, { threshold: 0.45 });

function updateOverviewPlay() {
  if (overviewMotion.ended) overviewPlay.textContent = "Replay animation";
  else overviewPlay.textContent = overviewMotion.paused ? "Play animation" : "Pause animation";
}

overviewPlay.addEventListener("click", () => {
  overviewObserver.disconnect();
  if (overviewMotion.paused) overviewMotion.play().catch(updateOverviewPlay);
  else overviewMotion.pause();
});
for (const event of ["play", "pause", "ended"]) overviewMotion.addEventListener(event, updateOverviewPlay);
overviewMotion.controls = false;
overviewPlay.hidden = false;
overviewObserver.observe(overviewMotion);

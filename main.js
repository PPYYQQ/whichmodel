for (const carousel of document.querySelectorAll("[data-carousel]")) {
  const slides = [...carousel.querySelectorAll(".slide")];
  const controls = carousel.querySelector(".carousel-controls");
  const status = controls.querySelector("[role='status']");
  let active = 0;

  function move(step) {
    slides[active].hidden = true;
    active = (active + step + slides.length) % slides.length;
    slides[active].hidden = false;
    status.textContent = `${active + 1} / ${slides.length}`;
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
}

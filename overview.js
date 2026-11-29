const overview = document.querySelector("[data-overview]");
const overviewPlayer = overview.querySelector("[data-overview-player]");
const overviewCanvas = overview.querySelector("[data-overview-canvas]");
const overviewFlow = overview.querySelector("[data-overview-flow]");
const overviewExpansion = overview.querySelector("[data-overview-expansion]");
const overviewTrack = overview.querySelector("[data-overview-track]");
const overviewCount = overview.querySelector("[data-overview-count]");
const overviewPlay = overview.querySelector("[data-overview-play]");
const overviewCopy = overview.querySelector("[data-overview-copy]");
const overviewTitle = overview.querySelector("[data-overview-title]");
const overviewDescription = overview.querySelector("[data-overview-description]");
const overviewAnnouncement = overview.querySelector("[data-overview-announcement]");
const overviewReducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const overviewSteps = [
  { title: "Start with one shared prompt", detail: "Use the same ImageNet prompt, such as “a photo of zebra”, for all four generators." },
  { title: "Generate four matched sets", detail: "HiDream, FLUX.2, Hunyuan and Qwen each make their own images from the same prompts." },
  { title: "Nearly perfect attribution", detail: "ResNet-50 reaches 100.00% on held-out ImageNet prompts and 98.94% on Winoground." },
  { title: "What gives the source away?", detail: "We analyze visual cues at three levels.", analysis: true },
];

const attributionCrops = [
  { step: 0, bounds: [150, 0, 1103, 80], motion: "rise", delay: 0 },
  { step: 0, bounds: [26, 80, 1352, 105], motion: "down", delay: 250 },
  { step: 1, bounds: [48, 185, 282, 276], motion: "rise", delay: 0 },
  { step: 1, bounds: [389, 185, 281, 276], motion: "rise", delay: 100 },
  { step: 1, bounds: [733, 185, 282, 276], motion: "rise", delay: 200 },
  { step: 1, bounds: [1078, 185, 281, 276], motion: "rise", delay: 300 },
  { step: 2, bounds: [212, 461, 1042, 35], motion: "across", delay: 0 },
  { step: 2, bounds: [529, 496, 347, 75], motion: "rise", delay: 220 },
  { step: 2, bounds: [687, 571, 29, 33], motion: "down", delay: 490 },
  { step: 2, bounds: [260, 605, 886, 137], motion: "rise", delay: 680 },
];

const analysisCrops = [
  { name: "Low level", detail: "Texture, color, edges…", bounds: [370, 827, 282, 261] },
  { name: "Mid level", detail: "Masks, depth and albedo", bounds: [666, 827, 286, 261] },
  { name: "High level", detail: "Style and background", bounds: [967, 827, 396, 261] },
];

const overviewSourceWidth = 1404;
const overviewSourceHeight = 1149;
const overviewAttributionHeight = 744;
const overviewStepDuration = 4000;
let overviewProgress;
let overviewVisible = false;
let overviewPlaying = !overviewReducedMotion.matches;
let overviewAtEnd = false;

function makeOverviewCrop([left, top, width, height]) {
  const crop = document.createElement("span");
  crop.className = "overview-crop";
  crop.style.backgroundSize = (100 * overviewSourceWidth / width) + "% " + (100 * overviewSourceHeight / height) + "%";
  crop.style.backgroundPosition = (100 * left / (overviewSourceWidth - width)) + "% " + (100 * top / (overviewSourceHeight - height)) + "%";
  return crop;
}

const overviewAttribution = overview.querySelector("[data-overview-attribution]");
const overviewPieces = attributionCrops.map(({ step, bounds, motion, delay }) => {
  const [left, top, width, height] = bounds;
  const element = makeOverviewCrop(bounds);
  element.classList.add("overview-piece", "overview-piece-" + motion);
  element.hidden = true;
  element.style.left = (100 * left / overviewSourceWidth) + "%";
  element.style.top = (100 * top / overviewAttributionHeight) + "%";
  element.style.width = (100 * width / overviewSourceWidth) + "%";
  element.style.height = (100 * height / overviewAttributionHeight) + "%";
  element.style.setProperty("--entrance-delay", delay + "ms");
  overviewAttribution.append(element);
  return { element, step };
});

const overviewAnalysis = overview.querySelector("[data-overview-analysis]");
for (const [index, { name, detail, bounds }] of analysisCrops.entries()) {
  const element = document.createElement("div");
  element.className = "overview-cue";
  element.setAttribute("role", "listitem");
  element.style.setProperty("--cue-delay", (120 + index * 140) + "ms");
  const crop = makeOverviewCrop(bounds);
  crop.style.aspectRatio = bounds[2] + " / " + bounds[3];
  const label = document.createElement("strong");
  label.textContent = name;
  const description = document.createElement("span");
  description.textContent = detail;
  element.append(crop, label, description);
  overviewAnalysis.append(element);
}

const overviewButtons = overviewSteps.map(({ title }, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "overview-segment";
  button.title = title;
  button.setAttribute("aria-label", "Step " + (index + 1) + " of " + overviewSteps.length + ". " + title);
  button.setAttribute("aria-controls", overviewCopy.id);
  const fill = document.createElement("span");
  button.append(fill);
  button.addEventListener("click", () => showOverviewStep(index, true));
  overviewTrack.append(button);
  return { button, fill };
});

function syncOverviewPlayback() {
  const action = overviewAtEnd ? "Replay" : overviewPlaying ? "Pause" : "Play";
  overviewPlay.textContent = action;
  overviewPlay.setAttribute("aria-label", action + " research overview");
  if (overviewAtEnd) return;
  if (overviewPlaying && overviewVisible && !document.hidden) overviewProgress.play();
  else overviewProgress.pause();
}

function showOverviewStep(index, announce = false) {
  const { title, detail, analysis = false } = overviewSteps[index];
  overviewAtEnd = index === overviewSteps.length - 1;
  overviewCanvas.dataset.step = index;
  overviewExpansion.setAttribute("aria-hidden", String(!analysis));
  overviewTitle.textContent = title;
  overviewDescription.textContent = detail;
  overviewCount.textContent = (index + 1) + " / " + overviewSteps.length;
  if (announce) overviewAnnouncement.textContent = title + ". " + detail;
  if (!overviewReducedMotion.matches) overviewCopy.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 280 });

  for (const { element, step } of overviewPieces) {
    if (step > index) element.classList.remove("is-entering");
    else if (element.hidden) element.classList.toggle("is-entering", step === index);
    element.hidden = step > index;
  }

  for (const [position, { button }] of overviewButtons.entries()) {
    button.tabIndex = position === index ? 0 : -1;
    if (position === index) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
    button.classList.toggle("is-complete", position < index);
  }
  overviewProgress?.cancel();
  overviewProgress = overviewButtons[index].fill.animate(
    [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
    { duration: overviewStepDuration, fill: "both" }
  );
  if (overviewAtEnd) overviewProgress.finish();
  else overviewProgress.finished.then(() => showOverviewStep(index + 1), () => {});
  syncOverviewPlayback();
}

overviewTrack.addEventListener("keydown", (event) => {
  let index;
  const focused = overviewButtons.findIndex(({ button }) => button === event.target);
  if (event.key === "ArrowLeft") index = (focused + overviewSteps.length - 1) % overviewSteps.length;
  else if (event.key === "ArrowRight") index = (focused + 1) % overviewSteps.length;
  else if (event.key === "Home") index = 0;
  else if (event.key === "End") index = overviewSteps.length - 1;
  else return;
  event.preventDefault();
  showOverviewStep(index, true);
  overviewButtons[index].button.focus({ preventScroll: true });
});

overviewPlay.addEventListener("click", () => {
  if (overviewAtEnd) {
    overviewPlaying = true;
    showOverviewStep(0, true);
    return;
  }
  overviewPlaying = !overviewPlaying;
  syncOverviewPlayback();
});
overviewReducedMotion.addEventListener("change", () => {
  overviewPlaying = !overviewReducedMotion.matches;
  syncOverviewPlayback();
});
document.addEventListener("visibilitychange", syncOverviewPlayback);

overview.querySelector("[data-overview-fallback]").hidden = true;
overviewPlayer.hidden = false;
showOverviewStep(0);
new IntersectionObserver(([entry]) => {
  overviewVisible = entry.intersectionRatio >= 0.35;
  syncOverviewPlayback();
}, { threshold: 0.35 }).observe(overviewFlow);

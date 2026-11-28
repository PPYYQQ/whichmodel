const sourceGameQuestions = [
  {"image":"goldfish.webp","prompt":"a photo of goldfish","answer":"hidream","alternative":"flux","prediction":"hidream","probabilities":{"hidream":0.9999999688068629,"flux":3.119313699488377e-8}},
  {"image":"airliner.webp","prompt":"a photo of airliner","answer":"flux","alternative":"hidream","prediction":"flux","probabilities":{"hidream":1.6492366308363457e-8,"flux":0.9999999835076336}},
  {"image":"church.webp","prompt":"a photo of church","answer":"hunyuan","alternative":"hidream","prediction":"hunyuan","probabilities":{"hidream":0.0017218371226004976,"hunyuan":0.9982781628773993}},
  {"image":"analog-clock.webp","prompt":"a photo of analog clock","answer":"hidream","alternative":"hunyuan","prediction":"hidream","probabilities":{"hidream":0.9999999999592273,"hunyuan":4.077263898970659e-11}},
  {"image":"chameleon.webp","prompt":"a photo of African chameleon","answer":"qwen","alternative":"hidream","prediction":"qwen","probabilities":{"hidream":2.6615895385110052e-8,"qwen":0.9999999733841045}},
  {"image":"cornet.webp","prompt":"a photo of cornet","answer":"hidream","alternative":"qwen","prediction":"hidream","probabilities":{"hidream":0.9999999669433741,"qwen":3.305662599736352e-8}},
  {"image":"macaw.webp","prompt":"a photo of macaw","answer":"flux","alternative":"hunyuan","prediction":"flux","probabilities":{"flux":0.9999999285033514,"hunyuan":7.149664866985212e-8}},
  {"image":"mountain-bike.webp","prompt":"a photo of mountain bike","answer":"hunyuan","alternative":"flux","prediction":"hunyuan","probabilities":{"flux":2.883462628976539e-7,"hunyuan":0.999999711653737}},
  {"image":"pretzel.webp","prompt":"a photo of pretzel","answer":"qwen","alternative":"flux","prediction":"qwen","probabilities":{"flux":1.6253454249685797e-8,"qwen":0.9999999837465456}},
  {"image":"umbrella.webp","prompt":"a photo of umbrella","answer":"flux","alternative":"qwen","prediction":"flux","probabilities":{"flux":0.9999999685464381,"qwen":3.145356197048387e-8}},
  {"image":"fiddler-crab.webp","prompt":"a photo of fiddler crab","answer":"hunyuan","alternative":"qwen","prediction":"hunyuan","probabilities":{"hunyuan":0.9999999534599784,"qwen":4.65400216676595e-8}},
  {"image":"quilt.webp","prompt":"a photo of quilt","answer":"qwen","alternative":"hunyuan","prediction":"qwen","probabilities":{"hunyuan":2.4904482523490065e-7,"qwen":0.9999997509551749}},
  {"image":"koala.webp","prompt":"a photo of koala","answer":"hidream","alternative":"flux","prediction":"hidream","probabilities":{"hidream":0.9999999999999101,"flux":8.987268068111786e-14}},
  {"image":"volcano.webp","prompt":"a photo of volcano","answer":"flux","alternative":"hunyuan","prediction":"flux","probabilities":{"flux":0.9999955231055622,"hunyuan":0.000004476894437772803}},
  {"image":"espresso.webp","prompt":"a photo of espresso","answer":"hunyuan","alternative":"qwen","prediction":"hunyuan","probabilities":{"hunyuan":0.9997220547091509,"qwen":0.0002779452908490081}},
];

const sourceGame = document.querySelector("#source-game");
const sourceInstructions = sourceGame.querySelector("[data-game-instructions]");
const sourceReplay = sourceGame.querySelector("[data-replay-game]");
const sourceResults = sourceGame.querySelector("[data-game-results]");
const sourcePlay = sourceGame.querySelector("[data-game-play]");
const sourceProgress = sourceGame.querySelector("[data-game-progress]");
const sourceBoard = sourceGame.querySelector("[data-game-board]");
const sourceTestPrompt = sourceGame.querySelector("[data-test-prompt]");
const sourceTestImage = sourceGame.querySelector("[data-test-image]");
const sourceBurst = sourceGame.querySelector("[data-game-burst]");
const sourceReferencePrompt = sourceGame.querySelector("[data-reference-prompt]");
const sourceReferenceImages = [...sourceGame.querySelectorAll("[data-reference-image]")];
const sourceChoices = [...sourceGame.querySelectorAll("[data-model-choice]")];
const sourceFeedback = sourceGame.querySelector("[data-game-feedback]");
const sourceReveal = sourceGame.querySelector("[data-game-reveal]");
const sourceMark = sourceGame.querySelector("[data-answer-mark]");
const sourceOutcome = sourceGame.querySelector("[data-game-outcome]");
const sourceAnswer = sourceGame.querySelector("[data-answer-model]");
const sourcePredictedModel = sourceGame.querySelector("[data-predicted-model]");
const sourceProbabilities = sourceGame.querySelector("[data-predicted-probabilities]");
const sourceNext = sourceGame.querySelector("[data-next-question]");

const sourceNames = {
  hidream: "HiDream-O1-Dev",
  flux: "FLUX.2-dev",
  hunyuan: "HunyuanImage-3.0",
  qwen: "Qwen-Image-2512",
};

const sourceReferenceSets = [
  { image: "zebra", prompt: "a photo of zebra" },
  { image: "fish", prompt: "a photo of anemone fish" },
  { image: "panda", prompt: "a photo of giant panda" },
  { image: "tabby", prompt: "a photo of tabby" },
];

const sourceStudyDistribution = [[40, 14], [50, 14], [60, 10], [70, 14], [80, 8], [90, 6], [100, 3]];

let sourceRounds = [];
let sourceRoundIndex = 0;
let sourceScore = 0;
let sourceAnswered = false;

function shuffledSourceQuestions(questions) {
  const order = [...questions];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [order[index], order[other]] = [order[other], order[index]];
  }
  return order;
}

function burstSourceMarks(mark) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const particles = Array.from({ length: 10 }, (_, index) => {
    const angle = index * Math.PI / 5;
    const distance = index % 2 === 0 ? 62 : 88;
    const particle = document.createElement("span");
    particle.textContent = mark;
    particle.style.setProperty("--burst-x", Math.round(Math.cos(angle) * distance) + "px");
    particle.style.setProperty("--burst-y", Math.round(Math.sin(angle) * distance) + "px");
    return particle;
  });
  sourceBurst.replaceChildren(...particles);
}

async function showSourceQuestion(moveFocus = true) {
  const question = sourceRounds[sourceRoundIndex];
  const options = Math.random() < 0.5
    ? [question.answer, question.alternative]
    : [question.alternative, question.answer];
  const reference = sourceReferenceSets[Math.floor(Math.random() * sourceReferenceSets.length)];
  sourceAnswered = false;
  sourceNext.hidden = true;
  sourceReveal.hidden = true;
  sourceBurst.replaceChildren();
  delete sourceBoard.dataset.outcome;
  sourceFeedback.classList.remove("is-sr-only");
  sourceFeedback.textContent = "Loading images…";
  sourceBoard.setAttribute("aria-busy", "true");
  sourceProgress.textContent = `Question ${sourceRoundIndex + 1} of ${sourceRounds.length}`;
  sourceTestPrompt.textContent = question.prompt;
  sourceTestImage.alt = `Test image for “${question.prompt}”`;
  sourceTestImage.src = `assets/game/${question.image}`;
  sourceReferencePrompt.textContent = reference.prompt;

  for (const [index, model] of options.entries()) {
    const button = sourceChoices[index];
    button.disabled = true;
    delete button.dataset.result;
    button.dataset.model = model;
    button.querySelector("[data-choice-label]").textContent = sourceNames[model];
    sourceReferenceImages[index].src = `assets/${reference.image}-${model}.webp`;
  }
  if (moveFocus) sourceProgress.focus();

  try {
    await Promise.all([sourceTestImage, ...sourceReferenceImages].map((image) => image.decode()));
    sourceFeedback.textContent = "";
    for (const button of sourceChoices) button.disabled = false;
  } catch {
    sourceFeedback.textContent = "The images could not load.";
    sourceNext.textContent = "Retry question";
    sourceNext.hidden = false;
  } finally {
    sourceBoard.removeAttribute("aria-busy");
  }
}

function beginSourceGame(moveFocus = true) {
  sourceRounds = shuffledSourceQuestions(sourceGameQuestions);
  sourceRoundIndex = 0;
  sourceScore = 0;
  sourceResults.hidden = true;
  sourceInstructions.hidden = false;
  sourcePlay.hidden = false;
  showSourceQuestion(moveFocus);
}

sourceReplay.addEventListener("click", () => beginSourceGame());

function showSourceResults() {
  const score = (100 * sourceScore) / sourceRounds.length;
  const accuracy = score.toFixed(2) + "%";
  const scoreCount = sourceScore + " of " + sourceRounds.length + " correct";
  const participants = sourceStudyDistribution.reduce((sum, [, count]) => sum + count, 0);
  const mean = sourceStudyDistribution.reduce((sum, [value, count]) => sum + value * count, 0) / participants;
  const rank = sourceStudyDistribution.reduce((place, [value, count]) => value > score ? place + count : place, 1);
  const ties = sourceStudyDistribution.find(([value]) => value === score)?.[1] ?? 0;
  const maxCount = Math.max(...sourceStudyDistribution.map(([, count]) => count));

  sourceResults.querySelector("[data-score-accuracy]").textContent = accuracy;
  sourceResults.querySelector("[data-score-count]").textContent = scoreCount;
  sourceResults.querySelector("[data-score-rank]").textContent = "#" + rank;
  sourceResults.querySelector("[data-score-total]").textContent = "of " + (participants + 1);
  const tieNote = sourceResults.querySelector("[data-score-tied]");
  tieNote.textContent = "Tied with " + ties + " participants";
  tieNote.hidden = ties === 0;

  sourceResults.querySelector("[data-study-mean]").textContent = mean.toFixed(2) + "%";
  sourceResults.querySelector("[data-study-count]").textContent = participants;
  sourceResults.querySelector("[data-study-max]").textContent = maxCount;
  sourceResults.querySelector("[data-study-mid]").textContent = maxCount / 2;
  sourceResults.querySelector("[data-study-mean-line]").style.setProperty("--score-position", mean + "%");
  sourceResults.querySelector("[data-player-score-line]").style.setProperty("--score-position", accuracy);
  sourceResults.querySelector("[data-score-bars]").replaceChildren(...sourceStudyDistribution.map(([value, count]) => {
    const bar = document.createElement("span");
    bar.style.setProperty("--score-position", value + "%");
    bar.style.setProperty("--bar-height", (100 * count / maxCount) + "%");
    return bar;
  }));
  const distribution = sourceStudyDistribution.map(([value, count]) => count + " scored " + value + "%").join(", ");
  sourceResults.querySelector("[data-score-chart]").setAttribute("aria-label", "Study accuracy distribution. " + distribution + ".");

  sourceInstructions.hidden = true;
  sourcePlay.hidden = true;
  sourceNext.hidden = true;
  sourceReveal.hidden = true;
  sourceResults.hidden = false;
  sourceResults.querySelector("#source-score-title").focus();
  sourceFeedback.classList.add("is-sr-only");
  sourceFeedback.textContent = scoreCount + ". Reference rank " + rank + " of " + (participants + 1) + ".";
}

for (const button of sourceChoices) {
  button.addEventListener("click", () => {
    const question = sourceRounds[sourceRoundIndex];
    const correct = button.dataset.model === question.answer;
    sourceAnswered = true;
    if (correct) sourceScore += 1;
    for (const choice of sourceChoices) {
      choice.disabled = true;
      if (choice.dataset.model === question.answer) choice.dataset.result = "correct";
    }
    if (!correct) button.dataset.result = "incorrect";
    const outcome = correct ? "You got it!" : "Not this time";
    const mark = correct ? "✓" : "×";
    sourceBoard.dataset.outcome = sourceReveal.dataset.outcome = correct ? "correct" : "incorrect";
    sourceMark.textContent = mark;
    sourceOutcome.textContent = outcome;
    sourceAnswer.textContent = sourceNames[question.answer];
    sourcePredictedModel.textContent = sourceNames[question.prediction];
    sourceProbabilities.replaceChildren(...sourceChoices.map(({ dataset: { model } }) => {
      const row = document.createElement("div");
      const name = document.createElement("span");
      const value = document.createElement("strong");
      const bar = document.createElement("span");
      name.textContent = sourceNames[model];
      value.textContent = (question.probabilities[model] * 100).toFixed(2) + "%";
      bar.className = "source-game-probability-bar";
      bar.setAttribute("aria-hidden", "true");
      bar.style.setProperty("--probability", question.probabilities[model]);
      row.append(name, value, bar);
      return row;
    }));
    sourceReveal.hidden = false;
    sourceFeedback.classList.add("is-sr-only");
    sourceFeedback.textContent = `${outcome} Made by ${sourceNames[question.answer]}. ResNet-50 picked ${sourceNames[question.prediction]}.`;
    burstSourceMarks(mark);
    sourceNext.textContent = sourceRoundIndex === sourceRounds.length - 1 ? "See score →" : "Next question →";
    sourceNext.hidden = false;
    sourceNext.focus({ preventScroll: true });
  });
}

sourceNext.addEventListener("click", () => {
  if (!sourceAnswered) {
    showSourceQuestion();
    return;
  }
  sourceRoundIndex += 1;
  if (sourceRoundIndex < sourceRounds.length) {
    showSourceQuestion();
    return;
  }
  showSourceResults();
});

sourceGame.hidden = false;
beginSourceGame(false);

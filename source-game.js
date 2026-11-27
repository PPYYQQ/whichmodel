const sourceGameQuestions = [
  {"image":"01.webp","prompt":"a photo of goldfish","answer":"hidream","alternative":"flux","prediction":"hidream","probabilities":{"hidream":0.9999999688068629,"flux":3.119313699488377e-8}},
  {"image":"02.webp","prompt":"a person walking in a field of yellow flowers with a red dress","answer":"flux","alternative":"hidream","prediction":"flux","probabilities":{"hidream":6.748897699299638e-9,"flux":0.9999999932511023}},
  {"image":"03.webp","prompt":"the sea is rough but the rocks are smooth","answer":"hunyuan","alternative":"hidream","prediction":"hunyuan","probabilities":{"hidream":3.99504720631051e-7,"hunyuan":0.9999996004952794}},
  {"image":"04.webp","prompt":"the train is moving fast while the person is still","answer":"hidream","alternative":"hunyuan","prediction":"hidream","probabilities":{"hidream":0.9999999999989557,"hunyuan":1.0443081454553206e-12}},
  {"image":"05.webp","prompt":"a photo of African chameleon","answer":"qwen","alternative":"hidream","prediction":"qwen","probabilities":{"hidream":2.6615895385110052e-8,"qwen":0.9999999733841045}},
  {"image":"06.webp","prompt":"a wood chess piece rests on metal objects","answer":"hidream","alternative":"qwen","prediction":"hidream","probabilities":{"hidream":0.999999791038764,"qwen":2.0896123596687841e-7}},
  {"image":"07.webp","prompt":"a photo of macaw","answer":"flux","alternative":"hunyuan","prediction":"flux","probabilities":{"flux":0.9999999285033514,"hunyuan":7.149664866985212e-8}},
  {"image":"08.webp","prompt":"there is a mug in some grass","answer":"hunyuan","alternative":"flux","prediction":"hunyuan","probabilities":{"flux":2.8933964396688824e-8,"hunyuan":0.9999999710660357}},
  {"image":"09.webp","prompt":"There is a mouse cake for a birthday","answer":"qwen","alternative":"flux","prediction":"qwen","probabilities":{"flux":7.45459078142538e-7,"qwen":0.9999992545409219}},
  {"image":"10.webp","prompt":"all paper airplanes fly on a straight path except for one which takes a curved one","answer":"flux","alternative":"qwen","prediction":"flux","probabilities":{"flux":0.9999976513791726,"qwen":0.0000023486208273280653}},
  {"image":"11.webp","prompt":"the red team kicking the ball directly next to the blue team","answer":"hunyuan","alternative":"qwen","prediction":"hunyuan","probabilities":{"hunyuan":0.9998338944682647,"qwen":0.0001661055317352335}},
  {"image":"12.webp","prompt":"a worker in a yellow hat uses a drill to the left of where the opening in the wall is","answer":"qwen","alternative":"hunyuan","prediction":"qwen","probabilities":{"hunyuan":5.596977863209827e-8,"qwen":0.9999999440302214}},
  {"image":"13.webp","prompt":"the balloon in the middle has less air and the other balloons have more air","answer":"hidream","alternative":"flux","prediction":"flux","probabilities":{"hidream":0.26267525165094036,"flux":0.7373247483490596}},
  {"image":"14.webp","prompt":"the square table has a round base","answer":"flux","alternative":"hunyuan","prediction":"flux","probabilities":{"flux":0.9999348288002143,"hunyuan":0.00006517119978562578}},
  {"image":"15.webp","prompt":"a photo of cairn","answer":"hunyuan","alternative":"qwen","prediction":"hunyuan","probabilities":{"hunyuan":0.9999999210447046,"qwen":7.895529549812169e-8}},
];

const sourceGame = document.querySelector("#source-game");
const sourceStart = sourceGame.querySelector("[data-start-game]");
const sourcePlay = sourceGame.querySelector("[data-game-play]");
const sourceProgress = sourceGame.querySelector("[data-game-progress]");
const sourceBoard = sourceGame.querySelector("[data-game-board]");
const sourceTestPrompt = sourceGame.querySelector("[data-test-prompt]");
const sourceTestImage = sourceGame.querySelector("[data-test-image]");
const sourceReferencePrompt = sourceGame.querySelector("[data-reference-prompt]");
const sourceReferenceImages = [...sourceGame.querySelectorAll("[data-reference-image]")];
const sourceChoices = [...sourceGame.querySelectorAll("[data-model-choice]")];
const sourceFeedback = sourceGame.querySelector("[data-game-feedback]");
const sourcePrediction = sourceGame.querySelector("[data-game-prediction]");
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

function sourcePercent(probability) {
  const percent = probability * 100;
  if (percent >= 99.9999995) return "≈100%";
  if (percent > 99.99) return `${Number(percent.toFixed(6))}%`;
  if (percent < 0.000001) return `${percent.toExponential(2)}%`;
  if (percent < 0.01) return `${Number(percent.toPrecision(3))}%`;
  return `${percent.toFixed(2)}%`;
}

async function showSourceQuestion() {
  const question = sourceRounds[sourceRoundIndex];
  const options = Math.random() < 0.5
    ? [question.answer, question.alternative]
    : [question.alternative, question.answer];
  const reference = sourceReferenceSets[Math.floor(Math.random() * sourceReferenceSets.length)];
  sourceAnswered = false;
  sourceNext.hidden = true;
  sourcePrediction.hidden = true;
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
    button.textContent = sourceNames[model];
    sourceReferenceImages[index].alt = `${sourceNames[model]} reference image for “${reference.prompt}”`;
    sourceReferenceImages[index].src = `assets/${reference.image}-${model}.webp`;
  }
  sourceProgress.focus();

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

sourceStart.addEventListener("click", () => {
  sourceRounds = shuffledSourceQuestions(sourceGameQuestions);
  sourceRoundIndex = 0;
  sourceScore = 0;
  sourceStart.hidden = true;
  sourcePlay.hidden = false;
  showSourceQuestion();
});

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
    sourceFeedback.textContent = `${correct ? "Correct." : "Incorrect."} ${sourceNames[question.answer]} generated this image.`;
    sourcePredictedModel.textContent = sourceNames[question.prediction];
    sourceProbabilities.textContent = sourceChoices.map(({ dataset }) =>
      `${sourceNames[dataset.model]} ${sourcePercent(question.probabilities[dataset.model])}`
    ).join(" · ");
    sourcePrediction.hidden = false;
    sourceNext.textContent = sourceRoundIndex === sourceRounds.length - 1 ? "See score" : "Next question";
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
  sourcePlay.hidden = true;
  sourceNext.hidden = true;
  sourcePrediction.hidden = true;
  sourceFeedback.textContent = `You got ${sourceScore} of ${sourceRounds.length} correct.`;
  sourceStart.textContent = "Play again";
  sourceStart.hidden = false;
  sourceStart.focus();
});

sourceGame.hidden = false;

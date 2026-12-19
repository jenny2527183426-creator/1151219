const vocabulary = [
  { word: "hola", pronunciation: "/ˈo.la/", meaning: "你好", category: "日常問候", example: "¡Hola! ¿Cómo estás?", exampleMeaning: "你好！你最近好嗎？" },
  { word: "gracias", pronunciation: "/ˈɡɾa.sjas/", meaning: "謝謝", category: "禮貌用語", example: "Muchas gracias.", exampleMeaning: "非常謝謝你。" },
  { word: "por favor", pronunciation: "/poɾ faˈβoɾ/", meaning: "請、麻煩你", category: "禮貌用語", example: "Un café, por favor.", exampleMeaning: "請給我一杯咖啡。" },
  { word: "amigo", pronunciation: "/aˈmi.ɣo/", meaning: "朋友（男性）", category: "人物關係", example: "Él es mi amigo.", exampleMeaning: "他是我的朋友。" },
  { word: "familia", pronunciation: "/faˈmi.lja/", meaning: "家人、家庭", category: "人物關係", example: "Mi familia es grande.", exampleMeaning: "我的家庭很大。" },
  { word: "agua", pronunciation: "/ˈa.ɣwa/", meaning: "水", category: "食物飲品", example: "Quiero agua, por favor.", exampleMeaning: "麻煩請給我水。" },
  { word: "casa", pronunciation: "/ˈka.sa/", meaning: "房子、家", category: "生活日常", example: "Mi casa es pequeña.", exampleMeaning: "我的家很小。" },
  { word: "perro", pronunciation: "/ˈpe.ro/", meaning: "狗", category: "可愛動物", example: "El perro es muy bonito.", exampleMeaning: "這隻狗很可愛。" },
  { word: "gato", pronunciation: "/ˈɡa.to/", meaning: "貓", category: "可愛動物", example: "El gato duerme.", exampleMeaning: "這隻貓在睡覺。" },
  { word: "libro", pronunciation: "/ˈli.βɾo/", meaning: "書", category: "生活日常", example: "Leo un libro.", exampleMeaning: "我在讀一本書。" },
  { word: "feliz", pronunciation: "/feˈlis/", meaning: "快樂的", category: "感受心情", example: "Estoy muy feliz.", exampleMeaning: "我非常快樂。" },
  { word: "adiós", pronunciation: "/aˈðjos/", meaning: "再見", category: "日常問候", example: "¡Adiós, hasta mañana!", exampleMeaning: "再見，明天見！" }
];

const card = document.querySelector("#flashcard");
const cardCounter = document.querySelector("#card-counter");
const cardProgress = document.querySelector("#card-progress-bar");
const cardWord = document.querySelector("#card-word");
const cardPronunciation = document.querySelector("#card-pronunciation");
const cardCategory = document.querySelector("#card-category");
const cardTranslation = document.querySelector("#card-translation");
const cardExample = document.querySelector("#card-example");
const cardExampleTranslation = document.querySelector("#card-example-translation");
const answerList = document.querySelector("#answer-list");
const quizWord = document.querySelector("#quiz-word");
const feedback = document.querySelector("#quiz-feedback");
const scoreLabel = document.querySelector("#score");
const nextQuestionButton = document.querySelector("#next-question");

let cardIndex = 0;
let currentQuestion = null;
let score = 0;
let answered = false;

function renderCard() {
  const item = vocabulary[cardIndex];
  card.classList.remove("is-flipped");
  card.setAttribute("aria-label", `翻開單字卡：${item.word}`);
  cardCounter.innerHTML = `${String(cardIndex + 1).padStart(2, "0")} <span>/</span> ${vocabulary.length}`;
  cardProgress.style.width = `${((cardIndex + 1) / vocabulary.length) * 100}%`;
  cardProgress.parentElement.setAttribute("aria-valuenow", String(cardIndex + 1));
  cardWord.textContent = item.word;
  cardPronunciation.textContent = item.pronunciation;
  cardCategory.textContent = item.category;
  cardTranslation.textContent = item.meaning;
  cardExample.textContent = item.example;
  cardExampleTranslation.textContent = item.exampleMeaning;
}

function showCard(offset) {
  cardIndex = (cardIndex + offset + vocabulary.length) % vocabulary.length;
  renderCard();
}

function createQuestion() {
  answered = false;
  feedback.textContent = "";
  feedback.classList.remove("is-wrong");
  nextQuestionButton.disabled = true;

  const previousWord = currentQuestion?.word;
  const choices = [...vocabulary];
  do {
    currentQuestion = choices[Math.floor(Math.random() * choices.length)];
  } while (choices.length > 1 && currentQuestion.word === previousWord);

  const distractors = vocabulary
    .filter((item) => item.word !== currentQuestion.word)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2);
  const options = [currentQuestion, ...distractors].sort(() => Math.random() - 0.5);

  quizWord.textContent = currentQuestion.word;
  answerList.replaceChildren(...options.map((option, index) => {
    const button = document.createElement("button");
    button.className = "answer-option";
    button.type = "button";
    button.dataset.correct = String(option.word === currentQuestion.word);
    button.setAttribute("aria-label", `選項 ${String.fromCharCode(65 + index)}：${option.meaning}`);
    button.innerHTML = `<span class="answer-letter" aria-hidden="true">${String.fromCharCode(65 + index)}</span><span class="answer-text"></span>`;
    button.querySelector(".answer-text").textContent = option.meaning;
    button.addEventListener("click", () => selectAnswer(button));
    return button;
  }));
}

function selectAnswer(selectedButton) {
  if (answered) return;
  answered = true;

  const correct = selectedButton.dataset.correct === "true";
  answerList.querySelectorAll(".answer-option").forEach((option) => {
    option.disabled = true;
    if (option.dataset.correct === "true") option.classList.add("is-correct");
  });

  if (correct) {
    score += 1;
    scoreLabel.textContent = String(score);
    feedback.textContent = "答對了！¡Muy bien! ✨";
  } else {
    selectedButton.classList.add("is-wrong");
    feedback.textContent = `再記一下：${currentQuestion.word} 是「${currentQuestion.meaning}」`;
    feedback.classList.add("is-wrong");
  }
  nextQuestionButton.disabled = false;
}

card.addEventListener("click", () => {
  const flipped = card.classList.toggle("is-flipped");
  card.setAttribute("aria-label", flipped ? "翻回西班牙文單字" : `翻開單字卡：${vocabulary[cardIndex].word}`);
});

document.querySelector("#previous-card").addEventListener("click", () => showCard(-1));
document.querySelector("#next-card").addEventListener("click", () => showCard(1));
document.querySelector("#speak-button").addEventListener("click", (event) => {
  if (!("speechSynthesis" in window)) {
    feedback.textContent = "這個瀏覽器目前不支援語音播放。";
    feedback.classList.add("is-wrong");
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(vocabulary[cardIndex].word);
  utterance.lang = "es-ES";
  utterance.rate = 0.85;
  const button = event.currentTarget;
  button.disabled = true;
  utterance.addEventListener("end", () => { button.disabled = false; });
  utterance.addEventListener("error", () => { button.disabled = false; });
  window.speechSynthesis.speak(utterance);
});
nextQuestionButton.addEventListener("click", createQuestion);

renderCard();
createQuestion();

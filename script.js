// Get reference to the HTML file.
const questionElement = document.querySelector("#question");
const answerButtonsElement = document.querySelector("#answer-buttons");
const nextButton = document.querySelector("#next-btn");
const feedbackTextElement = document.querySelector("#feedback-text");
const qNum = document.querySelector("#qNum");

function googleTranslateElementInit() {
  new google.translate.TranslateElement(
    { pageLanguage: "en" },
    "google_translate_element"
  );
}
let currentQuestionIndex = 0;
let score = 0;
let questions = [];

async function fetchQuestions() {


  try {
    const response = await fetch('https://opentdb.com/api.php?amount=10&category=18&type=multiple');
    const data = await response.json();
    questions = data.results;
    console.log(questions)
    showQuestion();
    nextButton.innerText = "Next question";
    nextButton.disabled = false;
  } catch (error) {
    questionElement.innerText = "Failed to load questions.";
  }
}

function startQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  nextButton.innerText = "Loading...";
  nextButton.disabled = true;

  fetchQuestions();
}

function showQuestion() {
  resetState();

  let currentQuestion = questions[currentQuestionIndex];
  let questionNo = currentQuestionIndex + 1;
  qNum.innerText = `${questionNo}/10`;
  questionElement.innerHTML = currentQuestion.question;

  const answers = [
    ...currentQuestion.incorrect_answers,
    currentQuestion.correct_answer,
  ];
  shuffleArray(answers);

  answers.forEach((answer) => {
    const button = document.createElement("button");
    button.classList.add("btn");
    button.classList.add("btn-outline-primary");
    button.innerHTML = answer;
    answerButtonsElement.appendChild(button);

    if (answer === currentQuestion.correct_answer) {
      button.dataset.correct = true;
    }

    button.addEventListener("click", selectAnswer);
  });
}

function resetState() {
  qNum.innerText = "";

  feedbackTextElement.innerText = "";
  nextButton.style.display = "none";
  while (answerButtonsElement.firstChild) {
    answerButtonsElement.removeChild(answerButtonsElement.firstChild);
  }
}

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function selectAnswer(e) {
  const selectedBtn = e.target;
  selectedBtn.classList.remove("btn-outline-success");
  selectedBtn.classList.remove("btn-danger-outline");

  selectedBtn.classList.add("btn-outline-primary");
  const isCorrect = selectedBtn.dataset.correct === "true";

  if (isCorrect) {
    score++;
    feedbackTextElement.innerText = "Right answer!";
    selectedBtn.classList.remove("btn-outline-primary");
    selectedBtn.classList.add("btn-outline-success");
  } else {
    selectedBtn.classList.remove("btn-outline-primary");
    selectedBtn.classList.remove("btn-outline-success");
    selectedBtn.classList.add("btn-outline-danger");

    Array.from(answerButtonsElement.children).forEach((button) => {
      if (button.dataset.correct === "true") {
        button.classList.remove("btn-outline-primary");
        button.classList.add("btn-outline-success");
        feedbackTextElement.innerText = `Wrong answer! The right answer is: ${button.innerText}`;
      }
      button.disabled = true;
    });
  }

  nextButton.style.display = "block";
}
nextButton.addEventListener("click", () => {
  if (nextButton.innerHTML === "Play Again") {
    startQuiz();
    return;
  }

  if (currentQuestionIndex < questions.length) {
    handleNextButton();
  }
});
function handleNextButton() {
  currentQuestionIndex++;
  if (currentQuestionIndex < questions.length) {
    showQuestion();
  } else {
    showScore();
  }
}

function showScore() {
  resetState();

  questionElement.innerHTML = `You scored ${score} out of ${questions.length}!`;
  nextButton.innerHTML = "Play Again";
  nextButton.style.display = "block";
}

startQuiz();

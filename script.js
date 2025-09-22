/* Inline typing logic (no visible textarea) */
const passages = [
  "The quick brown fox jumps over the lazy dog.",
  "Typing fast under pressure is a test of focus and precision.",
  "Practice consistently, and corrections will shrink, speed will grow.",
  "JavaScript gives front-end tools to build delightful interactions.",
  "Small daily improvements lead to impressive long-term growth."
];

const passageEl = document.getElementById('passage');
const hiddenInput = document.getElementById('hiddenInput');
const timeLeftEl = document.getElementById('timeLeft');
const wpmEl = document.getElementById('wpm');
const accuracyEl = document.getElementById('accuracy');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const timeSelect = document.getElementById('timeSelect');

let current = "";
let chars = [];       // array of characters
let position = 0;     // index user is at
let timer = null;
let timeLeft = parseInt(timeSelect.value);
let started = false;
let correctCount = 0;
let totalTyped = 0;

function loadPassage(){
  current = passages[Math.floor(Math.random() * passages.length)];
  passageEl.innerHTML = "";
  chars = current.split('');
  chars.forEach(ch => {
    const span = document.createElement('span');
    span.textContent = ch;
    passageEl.appendChild(span);
  });
  resetStats();
  markCaret();
}

/* Put caret class on current char */
function markCaret(){
  const spans = passageEl.querySelectorAll('span');
  spans.forEach(s => s.classList.remove('caret','space'));
  if(spans[position]){
    spans[position].classList.add('caret');
    if(spans[position].textContent === " ") {
      spans[position].classList.add('space');
    }
  } else if(spans.length){
    spans[spans.length-1].classList.add('caret');
  }
}

/* Start timer */
function startTest(){
  if(started) return;
  started = true;
  timeLeft = parseInt(timeSelect.value);
  timeLeftEl.textContent = timeLeft;

  if(timer) clearInterval(timer);
  timer = setInterval(()=> {
    timeLeft--;
    timeLeftEl.textContent = timeLeft;
    updateStats();
    if(timeLeft <= 0){
      clearInterval(timer);
      started = false;
      hiddenInput.blur();
    }
  }, 1000);
}

/* Restart to initial state */
function restartTest(){
  if(timer) clearInterval(timer);
  started = false;
  timeLeft = parseInt(timeSelect.value);
  timeLeftEl.textContent = timeLeft;
  resetStats();
  const spans = passageEl.querySelectorAll('span');
  spans.forEach(s => s.classList.remove('correct','incorrect','caret','space'));
  markCaret();
}

/* Update stats */
function updateStats(){
  const elapsed = parseInt(timeSelect.value) - timeLeft;
  if(elapsed <= 0) return;

  const words = correctCount / 5;
  const wpm = Math.round((words / elapsed) * 60);
  const accuracy = totalTyped > 0 ? Math.round((correctCount / totalTyped) * 100) : 100;

  wpmEl.textContent = wpm >= 0 ? wpm : 0;
  accuracyEl.textContent = accuracy >= 0 ? accuracy : 100;
}

/* Handle typing */
hiddenInput.addEventListener('keydown', (e) => {
  if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v'){
    e.preventDefault();
    return;
  }

  if(e.key === 'Tab' || e.key === 'Escape'){
    e.preventDefault();
    return;
  }

  // Backspace
  if(e.key === 'Backspace'){
    e.preventDefault();
    if(position > 0){
      position--;
      const spans = passageEl.querySelectorAll('span');
      const span = spans[position];
      if(span.classList.contains('correct')){
        correctCount = Math.max(0, correctCount - 1);
        totalTyped = Math.max(0, totalTyped - 1);
      } else if(span.classList.contains('incorrect')){
        totalTyped = Math.max(0, totalTyped - 1);
      }
      span.classList.remove('correct','incorrect');
      markCaret();
      updateStats();
    }
    return;
  }

  if(e.key.length > 1 && e.key !== ' ') return;

  if(!started) startTest();
  setTimeout(()=> { hiddenInput.value = ""; }, 0);

  const char = e.key === ' ' ? ' ' : e.key;
  const spans = passageEl.querySelectorAll('span');
  const targetSpan = spans[position];
  if(!targetSpan) return;

  totalTyped++;
  if(char === targetSpan.textContent){
    targetSpan.classList.add('correct');
    targetSpan.classList.remove('incorrect');
    correctCount++;
  } else {
    targetSpan.classList.add('incorrect');
    targetSpan.classList.remove('correct');
  }
  position++;
  markCaret();
  updateStats();

  // ✅ Auto load new passage when finished
  if(position >= chars.length){
    loadPassage();
  }
});

/* Prevent paste */
hiddenInput.addEventListener('paste', e => e.preventDefault());

/* Focus input on click */
passageEl.addEventListener('click', () => hiddenInput.focus());

/* Time selection */
timeSelect.addEventListener('change', () => {
  if(!started){
    timeLeft = parseInt(timeSelect.value);
    timeLeftEl.textContent = timeLeft;
  }
});

/* Helpers */
function resetStats(){
  position = 0;
  correctCount = 0;
  totalTyped = 0;
  wpmEl.textContent = "0";
  accuracyEl.textContent = "100";
}

/* Buttons */
startBtn.addEventListener('click', () => { hiddenInput.focus(); startTest(); });
restartBtn.addEventListener('click', () => {
  restartTest();
  hiddenInput.focus();
});

/* Init */
loadPassage();
restartTest();
window.addEventListener('load', () => hiddenInput.focus());

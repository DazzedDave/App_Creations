// =============================================
// VOCABULARY DATA (same words as flashcards)
// We copy the data here so this file works on its own.
// =============================================
const allWords = [
  { spanish: 'uno',     english: 'one'      },
  { spanish: 'dos',     english: 'two'      },
  { spanish: 'tres',    english: 'three'    },
  { spanish: 'cuatro',  english: 'four'     },
  { spanish: 'cinco',   english: 'five'     },
  { spanish: 'rojo',    english: 'red'      },
  { spanish: 'azul',    english: 'blue'     },
  { spanish: 'verde',   english: 'green'    },
  { spanish: 'amarillo',english: 'yellow'   },
  { spanish: 'naranja', english: 'orange'   },
  { spanish: 'gato',    english: 'cat'      },
  { spanish: 'perro',   english: 'dog'      },
  { spanish: 'pájaro',  english: 'bird'     },
  { spanish: 'conejo',  english: 'rabbit'   },
  { spanish: 'caballo', english: 'horse'    },
  { spanish: 'hola',    english: 'hello'    },
  { spanish: 'gracias', english: 'thank you'},
  { spanish: 'amigo',   english: 'friend'   },
  { spanish: 'casa',    english: 'house'    },
  { spanish: 'agua',    english: 'water'    },
  { spanish: 'comida',  english: 'food'     },
  { spanish: 'familia', english: 'family'   },
  { spanish: 'escuela', english: 'school'   }
];

// =============================================
// STATE VARIABLES
// =============================================
let selectedSpanishBtn = null;  // the Spanish button the player clicked
let selectedWord       = null;  // the Spanish word string from that button
let score              = 0;
let pairsFound         = 0;
let currentPairs       = [];    // the 5 word pairs in the current game

// =============================================
// GET HTML ELEMENTS
// =============================================
const spanishColumn  = document.getElementById('spanish-column');
const englishColumn  = document.getElementById('english-column');
const scoreDisplay   = document.getElementById('score');
const resultMessage  = document.getElementById('result-message');
const newGameBtn     = document.getElementById('new-game-btn');

// =============================================
// HELPER: SHUFFLE AN ARRAY
// This function randomizes the order of items in an array.
// It uses the Fisher-Yates shuffle algorithm.
// Math.random() gives a random number between 0 and 1.
// Math.floor() rounds down to the nearest whole number.
// =============================================
function shuffle(array) {
  const arr = [...array]; // make a copy so we don't change the original
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    // swap arr[i] and arr[j]
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// =============================================
// FUNCTIONS
// =============================================

// startGame: pick 5 random word pairs and render them on the board
function startGame() {
  // Reset state
  score = 0;
  pairsFound = 0;
  selectedSpanishBtn = null;
  selectedWord = null;
  resultMessage.textContent = '';
  updateScore();

  // Pick 5 random unique pairs from the full word list
  const shuffled = shuffle(allWords);
  currentPairs = shuffled.slice(0, 5); // take the first 5 from the shuffled list

  // Shuffle Spanish and English independently so they don't line up
  const spanishOrder = shuffle(currentPairs);
  const englishOrder = shuffle(currentPairs);

  // Clear the columns (remove old buttons)
  // We keep the column label <p> and remove everything after it
  while (spanishColumn.children.length > 1) spanishColumn.removeChild(spanishColumn.lastChild);
  while (englishColumn.children.length > 1) englishColumn.removeChild(englishColumn.lastChild);

  // Create Spanish word buttons
  spanishOrder.forEach(pair => {
    const btn = document.createElement('button');  // creates a new <button> element
    btn.textContent = pair.spanish;
    btn.className = 'match-option';
    btn.dataset.word = pair.spanish;               // stores the word on the button element
    btn.addEventListener('click', handleSpanishClick);
    spanishColumn.appendChild(btn);                // adds the button to the column
  });

  // Create English word buttons
  englishOrder.forEach(pair => {
    const btn = document.createElement('button');
    btn.textContent = pair.english;
    btn.className = 'match-option';
    btn.dataset.word = pair.english;
    btn.addEventListener('click', handleEnglishClick);
    englishColumn.appendChild(btn);
  });
}

// updateScore: refresh the score display
function updateScore() {
  scoreDisplay.textContent = 'Score: ' + score + ' / 5';
}

// handleSpanishClick: player clicked a Spanish word — highlight it and wait
function handleSpanishClick(event) {
  const btn = event.target; // "event.target" is the button that was clicked

  // If this button is already matched (correct), do nothing
  if (btn.classList.contains('correct')) return;

  // Deselect any previously selected Spanish button
  if (selectedSpanishBtn) {
    selectedSpanishBtn.classList.remove('selected');
  }

  // Select this button
  selectedSpanishBtn = btn;
  selectedWord = btn.dataset.word; // the Spanish word stored on the button
  btn.classList.add('selected');
}

// handleEnglishClick: player clicked an English word — check if it matches
function handleEnglishClick(event) {
  // If no Spanish word is selected yet, do nothing
  if (!selectedSpanishBtn) return;

  const englishBtn = event.target;

  // If this button is already matched, do nothing
  if (englishBtn.classList.contains('correct')) return;

  // Look up what the correct English translation should be
  const pair = currentPairs.find(p => p.spanish === selectedWord);
  const correctEnglish = pair.english;

  if (englishBtn.textContent === correctEnglish) {
    // CORRECT MATCH!
    selectedSpanishBtn.classList.remove('selected');
    selectedSpanishBtn.classList.add('correct');
    englishBtn.classList.add('correct');

    // Disable the matched buttons so they can't be clicked again
    selectedSpanishBtn.disabled = true;
    englishBtn.disabled = true;

    score++;
    pairsFound++;
    updateScore();

    // Check if all 5 pairs are found
    if (pairsFound === 5) {
      resultMessage.textContent = '🎉 ¡Perfecto! You matched them all!';
    }

    // Reset selection
    selectedSpanishBtn = null;
    selectedWord = null;

  } else {
    // WRONG MATCH — flash red, then reset
    selectedSpanishBtn.classList.remove('selected');
    selectedSpanishBtn.classList.add('incorrect');
    englishBtn.classList.add('incorrect');

    // setTimeout runs a function after a delay (in milliseconds)
    // 800ms = 0.8 seconds — gives the player time to see the red flash
    setTimeout(() => {
      selectedSpanishBtn.classList.remove('incorrect');
      englishBtn.classList.remove('incorrect');
      selectedSpanishBtn = null;
      selectedWord = null;
    }, 800);
  }
}

// =============================================
// EVENT LISTENERS
// =============================================
newGameBtn.addEventListener('click', startGame);

// =============================================
// START THE FIRST GAME AUTOMATICALLY WHEN THE PAGE LOADS
// =============================================
startGame();

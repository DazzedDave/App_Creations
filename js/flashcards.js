// =============================================
// VOCABULARY DATA
// An object that holds all our word sets.
// Each key (numbers, colors, etc.) maps to an array of word pairs.
// Each word pair is an object with two properties: spanish and english.
// =============================================
const vocabulary = {
  numbers: [
    { spanish: 'uno',    english: 'one'   },
    { spanish: 'dos',    english: 'two'   },
    { spanish: 'tres',   english: 'three' },
    { spanish: 'cuatro', english: 'four'  },
    { spanish: 'cinco',  english: 'five'  },
    { spanish: 'seis',   english: 'six'   },
    { spanish: 'siete',  english: 'seven' },
    { spanish: 'ocho',   english: 'eight' },
    { spanish: 'nueve',  english: 'nine'  },
    { spanish: 'diez',   english: 'ten'   }
  ],
  colors: [
    { spanish: 'rojo',     english: 'red'    },
    { spanish: 'azul',     english: 'blue'   },
    { spanish: 'verde',    english: 'green'  },
    { spanish: 'amarillo', english: 'yellow' },
    { spanish: 'naranja',  english: 'orange' },
    { spanish: 'morado',   english: 'purple' },
    { spanish: 'blanco',   english: 'white'  },
    { spanish: 'negro',    english: 'black'  }
  ],
  animals: [
    { spanish: 'gato',    english: 'cat'    },
    { spanish: 'perro',   english: 'dog'    },
    { spanish: 'pájaro',  english: 'bird'   },
    { spanish: 'pez',     english: 'fish'   },
    { spanish: 'conejo',  english: 'rabbit' },
    { spanish: 'caballo', english: 'horse'  },
    { spanish: 'vaca',    english: 'cow'    },
    { spanish: 'rana',    english: 'frog'   }
  ],
  common: [
    { spanish: 'hola',    english: 'hello'     },
    { spanish: 'gracias', english: 'thank you' },
    { spanish: 'amigo',   english: 'friend'    },
    { spanish: 'casa',    english: 'house'     },
    { spanish: 'agua',    english: 'water'     },
    { spanish: 'comida',  english: 'food'      },
    { spanish: 'familia', english: 'family'    },
    { spanish: 'escuela', english: 'school'    }
  ]
};

// =============================================
// STATE VARIABLES
// These track what's currently happening on the page.
// "let" means the value can change; "const" means it never changes.
// =============================================
let currentTopic = 'animals'; // which word set we're studying
let currentIndex = 0;         // which card we're on (0 = first card)
let isFlipped = false;        // is the card showing the back (English) side?

// =============================================
// GET REFERENCES TO HTML ELEMENTS
// document.getElementById finds the element with that id="" in the HTML.
// We store the result in a variable so we don't have to look it up every time.
// =============================================
const flashcard     = document.getElementById('flashcard');
const spanishWord   = document.getElementById('spanish-word');
const englishWord   = document.getElementById('english-word');
const counter       = document.getElementById('counter');
const topicTitle    = document.getElementById('topic-title');
const flipBtn       = document.getElementById('flip-btn');
const nextBtn       = document.getElementById('next-btn');
const prevBtn       = document.getElementById('prev-btn');

// =============================================
// FUNCTIONS
// A function is a named block of code you can run whenever you need it.
// =============================================

// loadTopic: switch to a different vocabulary set and restart from card 1
function loadTopic(topicName) {
  currentTopic = topicName;
  currentIndex = 0;
  isFlipped = false;

  // Capitalize the first letter for the heading
  topicTitle.textContent = 'Flashcards: ' + topicName.charAt(0).toUpperCase() + topicName.slice(1);

  showCard();
}

// showCard: update the page to display the current card
function showCard() {
  const words = vocabulary[currentTopic]; // the array for the current topic
  const word  = words[currentIndex];      // the current word pair object

  // Update the text inside the HTML elements
  spanishWord.textContent = word.spanish;
  englishWord.textContent = word.english;

  // Update the counter, e.g. "3 / 10"
  counter.textContent = (currentIndex + 1) + ' / ' + words.length;

  // Always show the front of the card when moving to a new card
  flashcard.classList.remove('flipped');
  isFlipped = false;
}

// flipCard: toggle between showing the Spanish front and English back
function flipCard() {
  isFlipped = !isFlipped; // the ! operator flips true to false and vice versa

  if (isFlipped) {
    flashcard.classList.add('flipped');    // CSS rotates the card
  } else {
    flashcard.classList.remove('flipped');
  }
}

// nextCard: move to the next card (wraps around to the first when at the end)
function nextCard() {
  const totalCards = vocabulary[currentTopic].length;
  currentIndex = (currentIndex + 1) % totalCards; // % is the "remainder" operator
  showCard();
}

// prevCard: move to the previous card (wraps around to the last when at the start)
function prevCard() {
  const totalCards = vocabulary[currentTopic].length;
  currentIndex = (currentIndex - 1 + totalCards) % totalCards;
  showCard();
}

// =============================================
// EVENT LISTENERS
// These tell the browser: "when the user does THIS, run THAT function"
// =============================================
flashcard.addEventListener('click', flipCard);   // clicking the card flips it
flipBtn.addEventListener('click', flipCard);
nextBtn.addEventListener('click', nextCard);
prevBtn.addEventListener('click', prevCard);

// =============================================
// URL PARAMETER DETECTION
// When the home page links to flashcards.html?topic=colors,
// we read that "topic=colors" part and load the right topic automatically.
// =============================================
const params     = new URLSearchParams(window.location.search);
const topicParam = params.get('topic'); // reads the value after "?topic="

if (topicParam && vocabulary[topicParam]) {
  loadTopic(topicParam); // if the URL has a valid topic, load it
} else {
  loadTopic('animals');  // otherwise default to animals
}

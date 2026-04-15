let timer = 0;
let interval = null;
let totalTime = 30;
let currentText = "";
let lastParagraph = "";

const textDisplay = document.getElementById("textDisplay");
const input = document.getElementById("input");
const timeDisplay = document.getElementById("time");
const wpmDisplay = document.getElementById("wpm");
const accuracyDisplay = document.getElementById("accuracy");


// LOAD FIRST PARAGRAPH
async function loadParagraph() {

currentText = await getRandomParagraph();
displayText();

}


// APPEND NEW PARAGRAPH
async function appendNewParagraph() {

let newText = await getRandomParagraph();

currentText += " " + newText;

displayText();

}
async function getRandomParagraph() {

try {

// PRIMARY API
let res = await fetch(
`https://baconipsum.com/api/?type=all-meat&paras=1&_=${Date.now()}`
);

let data = await res.json();

return data[0].replace(/\s+/g, " ");

} catch {

try {

// SECONDARY API
let res = await fetch(
`https://metaphorpsum.com/paragraphs/1/3`
);

let text = await res.text();

return text.replace(/\s+/g, " ");

} catch {

// FALLBACK TEXT
const fallbackTexts = [
"Typing practice improves speed and accuracy. Consistency is key to mastering any skill.",
"Developers improve skills by building real world projects and practicing daily.",
"Technology evolves rapidly and learning continuously is necessary for success."
];

return fallbackTexts[
Math.floor(Math.random() * fallbackTexts.length)
];

}

}
}


// DISPLAY TEXT
function displayText() {

textDisplay.innerHTML = currentText
.split("")
.map(char => `<span>${char}</span>`)
.join("");

}


// TIMER
function startTest() {

if (interval) return;

totalTime = Number(document.getElementById("timeSelect").value);
timer = totalTime;

timeDisplay.innerText = timer;

interval = setInterval(() => {

timer--;
timeDisplay.innerText = timer;

if (timer <= 0) {

clearInterval(interval);
interval = null;

let finalWPM = parseInt(wpmDisplay.innerText) || 0;
saveBestScore(finalWPM);

alert("⏳ Time Up!");
}

}, 1000);

}


// TYPING EVENT
input.addEventListener("input", () => {

startTest();

let inputText = input.value;
let spans = textDisplay.querySelectorAll("span");

let correct = 0;

spans.forEach((span, index) => {

let typedChar = inputText[index] || "";
let expectedChar = span.innerText;

if (typedChar === "") {
span.classList.remove("correct", "wrong");
}

else if (typedChar === expectedChar) {
span.classList.add("correct");
span.classList.remove("wrong");
correct++;
}

else {
span.classList.add("wrong");
span.classList.remove("correct");
}

});


// AUTO APPEND TEXT
if (inputText.length > currentText.length - 40) {
appendNewParagraph();
}


// WPM
let timeSpent = totalTime - timer;
let words = inputText.trim().split(/\s+/).length;

let wpm = Math.round((words / timeSpent) * 60);
wpmDisplay.innerText = wpm || 0;


// ACCURACY
let accuracy = inputText.length > 0
? Math.round((correct / inputText.length) * 100)
: 0;

accuracyDisplay.innerText = accuracy;

});


// LOCAL STORAGE
function saveBestScore(wpm) {

let best = parseInt(localStorage.getItem("bestWPM")) || 0;

if (wpm > best) {
localStorage.setItem("bestWPM", wpm);
}

showBestScore();
}

function showBestScore() {

let best = parseInt(localStorage.getItem("bestWPM")) || 0;
document.getElementById("bestScore").innerText = best;
}


// RESTART
function restartTest() {

clearInterval(interval);
interval = null;

input.value = "";

timer = 0;
timeDisplay.innerText = 0;
wpmDisplay.innerText = 0;
accuracyDisplay.innerText = 0;

loadParagraph();

}


// INITIAL LOAD
loadParagraph();
showBestScore();

/**
 * ============================================
 * MUGHAL ULTRA AI - STATIC SANDBOX APPLICATION
 * ============================================
 * 
 * In this file, you can write JavaScript logic to make your website interactive!
 */

// 1. SELECTING HTML ELEMENTS (using document.getElementById or querySelector)
const counterDisplay = document.getElementById("counter");
const btnIncrement = document.getElementById("btn-increment");
const btnDecrement = document.getElementById("btn-decrement");
const btnQuote = document.getElementById("btn-quote");
const quoteDisplay = document.getElementById("quote-display");

// 2. DEFINE APPLICATION STATE (Variables)
let currentCount = 0;

// Array of inspiring formulas/principles to display dynamically
const wisdomQuotes = [
    "💡 Tip 1: 'HTML structures the web, CSS paints the soul, and JS breathes life into it.'",
    "⚡ JavaScript is asynchronous! That means it can do multiple tasks without freezing the layout.",
    "🚀 Tailwind CSS makes styling lightning fast. It lets you write styles directly inside class names!",
    "🛠️ Developer Advice: 'Practice builds memory. Try changing the header color in style.css!'",
    "🧠 Always create logical, small functions to keep your code clean and highly readable.",
    "🇵🇰 Mughal Ultra AI formula: 'Hard work + Passion + Modern AI tools = World Class Craftsmanship.'"
];

// 3. DEFINE INTERACTION FUNCTIONS
function updateCounterUI() {
    counterDisplay.textContent = currentCount;
    
    // Aesthetic feedback animation when updating
    counterDisplay.style.transform = 'scale(1.15)';
    setTimeout(() => {
        counterDisplay.style.transform = 'scale(1)';
    }, 150);
}

function handleIncrement() {
    currentCount++;
    updateCounterUI();
}

function handleDecrement() {
    if (currentCount > 0) {
        currentCount--;
        updateCounterUI();
    }
}

function triggerRandomQuote() {
    // Select random item from our wisdomQuotes array
    const randomIndex = Math.floor(Math.random() * wisdomQuotes.length);
    const chosenQuote = wisdomQuotes[randomIndex];
    
    // Display with a simple text fade animation
    quoteDisplay.style.opacity = '0';
    setTimeout(() => {
        quoteDisplay.textContent = chosenQuote;
        quoteDisplay.style.opacity = '1';
    }, 150);
}

// 4. ATTACH LISTENERS (Connecting HTML actions to JS functions)
btnIncrement.addEventListener("click", handleIncrement);
btnDecrement.addEventListener("click", handleDecrement);
btnQuote.addEventListener("click", triggerRandomQuote);

// Optional: Add simple CSS transition timing on the elements
counterDisplay.style.transition = 'transform 0.15s ease-out';
quoteDisplay.style.transition = 'opacity 0.2s ease-out';

console.log("🚀 Static Sandbox Sandbox JS successfully initialized! Have fun learning.");

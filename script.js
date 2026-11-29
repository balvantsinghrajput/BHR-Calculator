
const resultDisplay = document.getElementById("result");
const expressionDisplay = document.getElementById("expression");

let current = "0";
let previous = "";
let operator = null;
let resetCurrent = false;
let memory = 0;
let soundEnabled = false;
let scientificMode = false;
let history = [];

// Update screen
function updateDisplay() {
    resultDisplay.textContent = current;

    expressionDisplay.textContent =
        previous && operator
        ? `${previous} ${operatorSymbol(operator)}`
        : "Ready to calculate";
}

function operatorSymbol(op) {
    return {
        "+": "+",
        "-": "−",
        "*": "×",
        "/": "÷"
    }[op] || op;
}

// Optional button sound
function playSound() {
    if (!soundEnabled) return;

    try {
        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.frequency.value = 500;
        oscillator.type = "sine";

        gain.gain.value = 0.04;

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.start();
        oscillator.stop(audio.currentTime + 0.04);
    } catch (error) {
        console.log("Sound unavailable");
    }
}

// Number input
function inputNumber(number) {
    playSound();

    if (resetCurrent) {
        current = number;
        resetCurrent = false;
    } else {
        current = current === "0"
            ? number
            : current + number;
    }

    updateDisplay();
}

// Decimal
function inputDecimal() {
    playSound();

    if (resetCurrent) {
        current = "0.";
        resetCurrent = false;
    } else if (!current.includes(".")) {
        current += ".";
    }

    updateDisplay();
}

// Select operator
function chooseOperator(op) {
    playSound();

    if (operator && !resetCurrent) {
        calculate();
    }

    previous = current;
    operator = op;
    resetCurrent = true;

    updateDisplay();
}

// Calculate
function calculate() {
    if (!operator || previous === "") return;

    const a = Number(previous);
    const b = Number(current);
    let answer;

    switch (operator) {
        case "+":
            answer = a + b;
            break;

        case "-":
            answer = a - b;
            break;

        case "*":
            answer = a * b;
            break;

        case "/":
            if (b === 0) {
                current = "Error";
                previous = "";
                operator = null;
                resetCurrent = true;
                updateDisplay();
                return;
            }

            answer = a / b;
            break;
    }

    const expression = `${previous} ${operatorSymbol(operator)} ${current}`;

    current = formatNumber(answer);

    addHistory(expression, current);

    previous = "";
    operator = null;
    resetCurrent = true;

    updateDisplay();
    playSound();
}

// Format results
function formatNumber(number) {
    if (!Number.isFinite(number)) return "Error";

    return String(Number(number.toPrecision(12)));
}

// Clear
function clearAll() {
    current = "0";
    previous = "";
    operator = null;
    resetCurrent = false;

    updateDisplay();
}

// Delete
function deleteLast() {
    if (resetCurrent) return;

    current = current.length > 1
        ? current.slice(0, -1)
        : "0";

    if (current === "-") current = "0";

    updateDisplay();
}

// Percentage
function percent() {
    current = formatNumber(Number(current) / 100);
    updateDisplay();
}

// Positive / negative
function toggleSign() {
    if (current !== "0" && current !== "Error") {
        current = current.startsWith("-")
            ? current.slice(1)
            : "-" + current;
    }

    updateDisplay();
}

// Scientific calculations
function scientificFunction(name) {
    const number = Number(current);
    let answer;

    switch (name) {
        case "sin":
            answer = Math.sin(number * Math.PI / 180);
            break;

        case "cos":
            answer = Math.cos(number * Math.PI / 180);
            break;

        case "tan":
            answer = Math.tan(number * Math.PI / 180);
            break;

        case "sqrt":
            answer = Math.sqrt(number);
            break;

        case "square":
            answer = number * number;
            break;

        case "reciprocal":
            answer = 1 / number;
            break;

        case "pi":
            answer = Math.PI;
            break;

        case "factorial":
            answer = factorial(number);
            break;
    }

    if (!Number.isFinite(answer)) {
        current = "Error";
    } else {
        const oldValue = current;
        current = formatNumber(answer);
        addHistory(`${name}(${oldValue})`, current);
    }

    resetCurrent = true;
    updateDisplay();
}

// Factorial
function factorial(number) {
    if (!Number.isInteger(number) || number < 0 || number > 170) {
        return NaN;
    }

    let answer = 1;

    for (let i = 2; i <= number; i++) {
        answer *= i;
    }

    return answer;
}

// Memory functions
function memoryFunction(action) {
    const value = Number(current);

    switch (action) {
        case "MC":
            memory = 0;
            break;

        case "MR":
            current = formatNumber(memory);
            resetCurrent = true;
            updateDisplay();
            break;

        case "M+":
            memory += value;
            break;

        case "M-":
            memory -= value;
            break;

        case "MS":
            memory = value;
            break;
    }

    playSound();
}

// History
function addHistory(expression, answer) {
    history.unshift({
        expression,
        answer
    });

    renderHistory();
}

function renderHistory() {
    const historyList = document.getElementById("historyList");

    if (history.length === 0) {
        historyList.innerHTML =
            '<p class="empty-history">Your calculations will appear here.</p>';
        return;
    }

    historyList.innerHTML = "";

    history.forEach(item => {
        const div = document.createElement("div");
        div.className = "history-item";

        const expression = document.createElement("div");
        expression.className = "history-expression";
        expression.textContent = item.expression;

        const answer = document.createElement("div");
        answer.className = "history-result";
        answer.textContent = item.answer;

        div.append(expression, answer);

        div.addEventListener("click", () => {
            current = item.answer;
            resetCurrent = true;
            updateDisplay();
        });

        historyList.appendChild(div);
    });
}

// Button handling
document.querySelector(".keypad").addEventListener("click", function(event) {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.number !== undefined) {
        inputNumber(button.dataset.number);
    }

    if (button.dataset.operator) {
        chooseOperator(button.dataset.operator);
    }

    switch (button.dataset.action) {
        case "clear":
            clearAll();
            break;

        case "delete":
            deleteLast();
            break;

        case "decimal":
            inputDecimal();
            break;

        case "equals":
            calculate();
            break;

        case "percent":
            percent();
            break;

        case "sign":
            toggleSign();
            break;
    }
});

// Scientific buttons
document.getElementById("scientificPanel")
    .addEventListener("click", function(event) {
        const button = event.target.closest("button");
        if (!button) return;

        scientificFunction(button.dataset.function);
    });

// Memory buttons
document.querySelector(".memory-row")
    .addEventListener("click", function(event) {
        const button = event.target.closest("button");
        if (!button) return;

        memoryFunction(button.dataset.memory);
    });

// Scientific mode
document.getElementById("scientificToggle")
    .addEventListener("click", function() {
        scientificMode = !scientificMode;

        document.getElementById("scientificPanel")
            .classList.toggle("hidden", !scientificMode);

        this.innerHTML = scientificMode
            ? 'Scientific <span>−</span>'
            : 'Scientific <span>＋</span>';
    });

// Theme
document.getElementById("themeBtn")
    .addEventListener("click", function() {
        document.body.classList.toggle("dark");

        this.textContent =
            document.body.classList.contains("dark")
            ? "☀"
            : "☾";
    });

// History panel
document.getElementById("historyBtn")
    .addEventListener("click", function() {
        document.getElementById("historyPanel")
            .classList.toggle("hidden");
    });

// Clear history
document.getElementById("clearHistory")
    .addEventListener("click", function() {
        history = [];
        renderHistory();
    });

// Copy result
document.getElementById("copyBtn")
    .addEventListener("click", async function() {
        try {
            await navigator.clipboard.writeText(current);
            this.textContent = "✓ Copied!";

            setTimeout(() => {
                this.textContent = "▢ Copy result";
            }, 1200);
        } catch (error) {
            this.textContent = "Copy unavailable";
        }
    });

// Sound toggle
document.getElementById("soundBtn")
    .addEventListener("click", function() {
        soundEnabled = !soundEnabled;

        this.textContent = soundEnabled
            ? "♫ Sound: ON"
            : "♫ Sound: OFF";

        playSound();
    });

// Keyboard support
document.addEventListener("keydown", function(event) {
    if (/^[0-9]$/.test(event.key)) {
        inputNumber(event.key);
    }

    else if (event.key === ".") {
        inputDecimal();
    }

    else if (["+", "-", "*", "/"].includes(event.key)) {
        chooseOperator(event.key);
    }

    else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculate();
    }

    else if (event.key === "Backspace") {
        deleteLast();
    }

    else if (event.key === "Escape") {
        clearAll();
    }
});

updateDisplay();

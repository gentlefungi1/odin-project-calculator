//Access DOM elements of the calculator
const inputSection = document.getElementById("input");

const  expressionDiv = document.getElementById("expression");

const resultDiv = document.getElementById("result");


//Define expression and result variable

let expression = "";
let result = "";


// Define event handler for button

function buttonClick(event){
    // Get value from clicked button

    const target = event.target;
    const action = target.dataset.action;
    const value = target.dataset.value;
    // console.log(target, action, value);

    // Switch case to control the calculator
    switch (action) {
        case "number":
            addValue(value);
            break;
        case "clear":
            clear();
            break;
        case "backspace":
        backspace();
        break;

        // Add the result to expression as a starting point if expression is empty

        case "addition":
        case "subtract":
        case "multiply":
        case "division":
            if (expression === "" && result !== "") {
                startFromResult(value);
            } else if (expression !== "") {
                // If last char is an operator, replace it with the new one
                if (isLastCharOperator()) {
                    expression = expression.slice(0, -1) + value;
                } else {
                    addValue(value);
                }
            }
            break;
        case "submit":
            submit();
            break;
        case "negate":
            negate();
            break;
        case "percent":
            percentage();
            break;
        case "decimal":
            addValue(value);
            break;
    }

    // Update the display

    updateDisplay(expression, result);

}


inputSection.addEventListener("click", buttonClick);

function addValue(value) {
    if (value === ".") {
        // Find the last operator index
        const lastOperatorIndex = Math.max(
            expression.lastIndexOf("+"),
            expression.lastIndexOf("-"),
            expression.lastIndexOf("*"),
            expression.lastIndexOf("/")
        );
        const lastDecimalIndex = expression.lastIndexOf(".");

        const lastNumberIndex = lastOperatorIndex;

        if (
            (lastDecimalIndex < lastOperatorIndex || lastDecimalIndex === -1) &&
            (expression === "" || expression.slice(lastNumberIndex + 1).indexOf(".") === -1)
        ) {
            expression += value;
        }
    } else {
        expression += value;
    }
}

function updateDisplay(expression, result){
    const displayExpr = expression
        .replace(/\*/g, '×')
        .replace(/\//g, '÷');
    expressionDiv.textContent = displayExpr;
    resultDiv.textContent = result;
}

function clear() {
    expression = "";
    result = "";
}

function backspace() {
    expression = expression.slice(0, -1);
}

function isLastCharOperator() {
    const lastChar = expression.slice(-1);
    return ["+", "-", "*", "/"].includes(lastChar);
}

function startFromResult(value) {
    expression += result + value;
}

function submit() {
    const evaluated = evaluateExpression();
    if (evaluated === "Invalid Input" || evaluated === "Error") {
        result = evaluated;
    } else {
        result = evaluated;
        expression = "";
    }
}

function evaluateExpression() {
    try {
        // Disallow characters that aren't numbers or basic operators
        if (!/^[0-9+\-*/.() ]+$/.test(expression)) {
            return "Invalid Input";
        }

        // Use Function constructor instead of eval (still not fully safe, but better)
        const result = Function(`'use strict'; return (${expression})`)();
        return isNaN(result) || !isFinite(result)
            ? " "
            : result < 1
            ? parseFloat(result.toFixed(10))
            : parseFloat(result.toFixed(2));
    } catch (error) {
        console.error("Safe eval error:", error);
        return "Error";
    }
}

function negate() {
    if (expression === "" && result !== "") {
        result = -result;
        return;
    }

    const match = expression.match(/(.*?)([\d.]+)$/);
    if (match) {
        const [_, start, number] = match;
        const negated = number.startsWith("-") ? number.slice(1) : `-${number}`;
        expression = `${start}${negated}`;
    }
}

function percentage() {
    if (expression === "") {
        if (result !== "") {
            result = parseFloat(result) / 100;
        }
        return;
    }

    const match = expression.match(/(.+?)([+\-*/])([\d.]+)$/);
    if (match) {
        const base = parseFloat(match[1].trim());
        const operator = match[2];
        const percent = parseFloat(match[3]);

        if (!isNaN(base) && !isNaN(percent)) {
            const computedPercent = base * (percent / 100);
            expression = `${base}${operator}${computedPercent}`;
        }
    } else {
        // If not a compound expression, just do simple percent
        const lastNum = parseFloat(expression);
        if (!isNaN(lastNum)) {
            expression = (lastNum / 100).toString();
        }
    }

    // Update result live if needed
    result = evaluateExpression();
}


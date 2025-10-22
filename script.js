// Define the Calculator class
class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.readyToReset = false; // Flag to clear display on new number after '='
        this.clear();
    }

    // C - Clear all
    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.readyToReset = false;
        this.updateDisplay();
    }

    // CE - Clear current entry
    clearEntry() {
        this.currentOperand = '0';
        this.updateDisplay();
    }

    // ← Backspace
    delete() {
        if (this.currentOperand.length <= 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.toString().slice(0, -1);
        }
        this.updateDisplay();
    }

    // Add number or decimal to display
    appendNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    // Handle standard operations (+, -, ×, ÷)
    chooseOperation(operation) {
        if (this.currentOperand === '' && this.previousOperand !== '') {
            // Allow changing operator if no new number is entered
            this.operation = operation;
            this.updateDisplay();
            return;
        }
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    // Handle unary operations (√, x², 1/x, ±, %)
    handleUnaryOperation(action) {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        
        let result;
        switch (action) {
            case 'sqrt':
                if (current < 0) {
                    this.currentOperand = 'Error';
                    this.updateDisplay();
                    return;
                }
                result = Math.sqrt(current);
                break;
            case 'square':
                result = current * current;
                break;
            case 'reciprocal':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.updateDisplay();
                    return;
                }
                result = 1 / current;
                break;
            case 'negate':
                result = current * -1;
                break;
            case 'percent':
                // Windows calculator: 100 + 10% = 110 (i.e., 10% of 100)
                const prev = parseFloat(this.previousOperand);
                if (isNaN(prev)) {
                    result = 0; // % of nothing is 0
                } else {
                    result = prev * (current / 100);
                }
                break;
            default:
                return;
        }
        this.currentOperand = this.formatNumber(result);
        this.updateDisplay();
    }
    
    // = Compute the result
    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.previousOperand = '';
                    this.operation = undefined;
                    this.updateDisplay();
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }
        
        this.currentOperand = this.formatNumber(computation);
        this.operation = undefined;
        this.previousOperand = '';
        this.readyToReset = true; // Set flag to clear on next number
    }

    // Helper for formatting large numbers (optional but nice)
    formatNumber(number) {
        const stringNumber = number.toString();
        // Limit precision to avoid long decimals
        if (stringNumber.includes('.')) {
             const parts = stringNumber.split('.');
             if (parts[1].length > 10) {
                 number = parseFloat(number.toFixed(10));
             }
        }
        return number.toString();
    }

    // Update the UI display
    updateDisplay() {
        this.currentOperandTextElement.innerText = this.currentOperand;
        if (this.operation != null) {
            this.previousOperandTextElement.innerText = 
                `${this.previousOperand} ${this.operation}`;
        } else {
            this.previousOperandTextElement.innerText = this.previousOperand;
        }
    }
}


// --- Event Listeners ---

// Select all DOM elements
const numberButtons = document.querySelectorAll('[data-number]');
const operatorButtons = document.querySelectorAll('[data-operator]');
const actionButtons = document.querySelectorAll('[data-action]');
const previousOperandTextElement = document.querySelector('[data-previous-operand]');
const currentOperandTextElement = document.querySelector('[data-current-operand]');

// Create a new calculator
const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

// Add listeners for number buttons (0-9, .)
numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        if (calculator.readyToReset || calculator.currentOperand === 'Error') {
            calculator.currentOperand = '';
            calculator.readyToReset = false;
        }
        calculator.appendNumber(button.innerText);
        calculator.updateDisplay();
    });
});

// Add listeners for operator buttons (+, -, ×, ÷)
operatorButtons.forEach(button => {
    button.addEventListener('click', () => {
        let operation = button.innerText.trim(); // Get the text from the button
        
        // --- This is the new part ---
        // Standardize the operation symbol, just in case
        if (operation === '−' || operation === '-') {
            operation = '-'; // Convert keyboard hyphen to math minus
        }
        if (operation === '*') {
            operation = '×'; // Convert keyboard asterisk to math multiply
        }
        // --- End of new part ---

        calculator.chooseOperation(operation);
        calculator.updateDisplay();
    });
});

// Add listeners for action buttons (C, CE, =, %, etc.)
actionButtons.forEach(button => {
    button.addEventListener('click', () => {
        const action = button.dataset.action;
        
        if (action === 'equals') {
            calculator.compute();
            calculator.updateDisplay();
            calculator.readyToReset = true;
        } else if (action === 'clear') {
            calculator.clear();
        } else if (action === 'clear-entry') {
            calculator.clearEntry();
        } else if (action === 'delete') {
            calculator.delete();
        } else {
            // Handle all unary operations
            calculator.handleUnaryOperation(action);
        }
    });
});

// Optional: Keyboard Support
window.addEventListener('keydown', (e) => {
    let key = e.key;
    if (key >= 0 && key <= 9) {
        if (calculator.readyToReset) {
            calculator.currentOperand = '';
            calculator.readyToReset = false;
        }
        calculator.appendNumber(key);
        calculator.updateDisplay();
    }
    if (key === '.') {
        calculator.appendNumber(key);
        calculator.updateDisplay();
    }
    if (key === '=' || key === 'Enter') {
        calculator.compute();
        calculator.updateDisplay();
    }
    if (key === 'Backspace') {
        calculator.delete();
    }
    if (key === 'Escape') {
        calculator.clear();
    }
    if (key === '+' || key === '-' || key === '*' || key === '/') {
        let op = key;
        if (key === '*') op = '×';
        if (key === '/') op = '÷';
        if (key === '-') op = '-';
        calculator.chooseOperation(op);
        calculator.updateDisplay();
    }
});
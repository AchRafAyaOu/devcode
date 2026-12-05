import type { Template } from '../types';

const t = (en: string, fr: string, ar: string) => ({ en, fr, ar }) as const;

const calculator: Template = {
  id: 'calculator',
  name: t('Calculator', 'Calculatrice', 'آلة حاسبة'),
  description: t(
    'A working calculator with CSS grid layout and full keyboard support.',
    'Une calculatrice fonctionnelle avec grille CSS et support clavier complet.',
    'آلة حاسبة تعمل بتخطيط شبكي ودعم كامل للوحة المفاتيح.',
  ),
  tags: ['html', 'css', 'javascript', 'layout', 'dom'],
  difficulty: 'Intermediate',
  minutes: 12,
  tone: 'accent',
  entry: 'index.html',
  files: [
    {
      name: 'index.html',
      language: 'html',
      source: `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Calculator</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main class="calculator" aria-label="Calculator">
    <output class="display" id="display" aria-live="polite">0</output>

    <div class="keys">
      <button type="button" data-action="clear" aria-label="Clear">C</button>
      <button type="button" data-value="÷" aria-label="Divide">÷</button>
      <button type="button" data-value="×" aria-label="Multiply">×</button>
      <button type="button" data-value="−" aria-label="Subtract">−</button>

      <button type="button" data-value="7">7</button>
      <button type="button" data-value="8">8</button>
      <button type="button" data-value="9">9</button>
      <button type="button" data-value="+" aria-label="Add">+</button>

      <button type="button" data-value="4">4</button>
      <button type="button" data-value="5">5</button>
      <button type="button" data-value="6">6</button>
      <button type="button" data-value="=" data-action="equals" aria-label="Equals">=</button>

      <button type="button" data-value="1">1</button>
      <button type="button" data-value="2">2</button>
      <button type="button" data-value="3">3</button>
      <button type="button" data-value="." aria-label="Decimal point">.</button>

      <button type="button" data-value="0" class="zero">0</button>
    </div>
  </main>
  <script src="script.js"></script>
</body>
</html>
`,
    },
    {
      name: 'style.css',
      language: 'css',
      source: `:root {
  color-scheme: dark;
  --page: #f0eef8;
  --panel: #242137;
  --panel-2: #353149;
  --text: #ffffff;
  --muted: #aaa2c9;
  --accent: #aa90f3;
  --accent-ink: #211a35;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

* { box-sizing: border-box; }

body {
  display: grid;
  min-height: 100vh;
  margin: 0;
  padding: 24px;
  place-items: center;
  background: var(--page);
  color: var(--text);
}

.calculator {
  width: min(340px, 100%);
  padding: 22px;
  border-radius: 24px;
  background: var(--panel);
  box-shadow: 0 24px 60px rgb(39 32 60 / 24%);
}

.display {
  display: block;
  min-height: 96px;
  padding: 16px 6px 20px;
  overflow-wrap: anywhere;
  text-align: right;
  font-size: 2.8rem;
  font-weight: 500;
  line-height: 1.2;
}

.keys {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 9px;
}

.keys button {
  height: 56px;
  border: 0;
  border-radius: 13px;
  background: var(--panel-2);
  color: var(--text);
  font: inherit;
  font-size: 1.1rem;
  cursor: pointer;
}

.keys button:hover { filter: brightness(1.18); }
.keys button:active { transform: translateY(1px); }

.keys button[data-action="clear"] {
  background: #4a4268;
  color: var(--muted);
}

.keys button[data-value="÷"],
.keys button[data-value="×"],
.keys button[data-value="−"],
.keys button[data-value="+"] {
  background: #4a4268;
  color: #d0bdff;
}

.keys button[data-action="equals"] {
  background: var(--accent);
  color: var(--accent-ink);
  font-weight: 700;
}

.keys .zero { grid-column: span 4; }

button:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
}

@media (max-width: 480px) {
  body { padding: 12px; }
  .calculator { padding: 16px; }
  .keys button { height: 50px; }
}
`,
    },
    {
      name: 'script.js',
      language: 'js',
      source: `const display = document.querySelector('#display');
const keys = document.querySelector('.keys');

let current = '0';
let previous = null;
let operator = null;
let waitingForOperand = false;

const OPERATORS = ['+', '−', '×', '÷'];

function paint() {
  display.textContent = current;
}

function reset() {
  current = '0';
  previous = null;
  operator = null;
  waitingForOperand = false;
  paint();
}

function inputDigit(digit) {
  if (current === 'Error') reset();

  if (waitingForOperand) {
    current = digit;
    waitingForOperand = false;
  } else {
    current = current === '0' ? digit : current + digit;
  }
  paint();
}

function inputDecimal() {
  if (current === 'Error') reset();

  if (waitingForOperand) {
    current = '0.';
    waitingForOperand = false;
  } else if (!current.includes('.')) {
    current += '.';
  }
  paint();
}

function calculate(a, b, op) {
  const x = Number(a);
  const y = Number(b);

  if (op === '+') return String(x + y);
  if (op === '−') return String(x - y);
  if (op === '×') return String(x * y);
  if (op === '÷') return y === 0 ? 'Error' : String(x / y);
  return String(y);
}

function chooseOperator(next) {
  if (current === 'Error') reset();

  if (operator && previous !== null && !waitingForOperand) {
    current = calculate(previous, current, operator);

    if (current === 'Error') {
      previous = null;
      operator = null;
      waitingForOperand = true;
      paint();
      return;
    }

    previous = current;
  } else {
    previous = current;
  }

  operator = next;
  waitingForOperand = true;
  paint();
}

function equals() {
  if (!operator || previous === null) return;

  current = calculate(previous, current, operator);
  previous = null;
  operator = null;
  waitingForOperand = true;
  paint();
}

keys.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const action = button.dataset.action;
  const value = button.dataset.value;

  if (action === 'clear') reset();
  else if (action === 'equals') equals();
  else if (value === '.') inputDecimal();
  else if (OPERATORS.includes(value)) chooseOperator(value);
  else if (value) inputDigit(value);
});

const keyboardMap = {
  '+': '[data-value="+"]',
  '-': '[data-value="−"]',
  '*': '[data-value="×"]',
  '/': '[data-value="÷"]',
  '.': '[data-value="."]',
  Enter: '[data-action="equals"]',
  Escape: '[data-action="clear"]',
};

document.addEventListener('keydown', (event) => {
  if (
    event.key === 'Enter' &&
    document.activeElement instanceof HTMLElement &&
    document.activeElement.closest('button')
  ) {
    return;
  }

  const selector = /^[0-9]$/.test(event.key)
    ? '[data-value="' + event.key + '"]'
    : keyboardMap[event.key];

  if (!selector) return;

  const button = document.querySelector(selector);
  if (!button) return;

  event.preventDefault();
  button.click();
});

paint();
`,
    },
  ],
};

export default calculator;

import type { Template } from '../types';

const t = (en: string, fr: string, ar: string) => ({ en, fr, ar }) as const;

const todoApp: Template = {
  id: 'todo-app',
  name: t('Todo list', 'Liste de tâches', 'قائمة المهام'),
  description: t(
    'Add, complete, and remove tasks with a small, keyboard-friendly interface.',
    'Ajoutez, terminez et supprimez des tâches avec une petite interface accessible au clavier.',
    'أضف المهام وأكملها واحذفها بواجهة صغيرة تعمل بلوحة المفاتيح.',
  ),
  tags: ['html', 'css', 'javascript', 'forms', 'dom'],
  difficulty: 'Beginner',
  minutes: 10,
  tone: 'warm',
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
  <title>Todo list</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main class="app">
    <header>
      <p class="eyebrow">A small, useful list</p>
      <h1>Today</h1>
      <p class="lead">Add a task, finish it, or remove it. Everything stays in memory.</p>
    </header>

    <form class="task-form">
      <label class="sr-only" for="new-task">New task</label>
      <input
        id="new-task"
        type="text"
        required
        aria-label="New task"
        placeholder="What needs doing?"
        autocomplete="off"
      >
      <button type="submit">Add</button>
    </form>

    <p class="count" aria-live="polite"><span id="task-count">0</span> tasks</p>
    <ul class="tasks" id="task-list"></ul>
    <p class="empty" id="empty-state">Nothing here yet. Add your first task.</p>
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
  color-scheme: light;
  --ink: #2a211c;
  --muted: #77685f;
  --paper: #fbf6f0;
  --surface: #fffdf9;
  --line: #e8ddd2;
  --accent: #a95f30;
  --accent-soft: #f6e5d6;
  --done: #8d8178;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

* { box-sizing: border-box; }

body {
  display: grid;
  min-height: 100vh;
  margin: 0;
  padding: 24px;
  place-items: center;
  background: var(--paper);
  color: var(--ink);
  line-height: 1.6;
}

.app {
  width: min(520px, 100%);
  padding: 30px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--surface);
  box-shadow: 0 18px 50px rgb(42 33 28 / 8%);
}

.eyebrow {
  margin: 0 0 6px;
  color: var(--accent);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: 2rem;
  letter-spacing: -0.04em;
}

.lead {
  margin: 8px 0 24px;
  color: var(--muted);
  font-size: 0.92rem;
}

.task-form {
  display: flex;
  gap: 8px;
}

.task-form input {
  flex: 1;
  min-width: 0;
  height: 44px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: #fff;
  color: inherit;
  font: inherit;
}

.task-form button {
  height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: 9px;
  background: var(--accent);
  color: #fff;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.task-form button:hover { filter: brightness(1.08); }

.count {
  margin: 18px 0 8px;
  color: var(--muted);
  font-size: 0.8rem;
}

.tasks {
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.task {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 2px;
  border-top: 1px solid var(--line);
}

.task:first-child { border-top: 0; }

.task input[type="checkbox"] {
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
  accent-color: var(--accent);
}

.task-text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.is-done .task-text {
  color: var(--done);
  text-decoration: line-through;
}

.remove {
  padding: 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--accent);
  font: inherit;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}

.remove:hover { background: var(--accent-soft); }

.empty {
  margin: 12px 0 0;
  color: var(--muted);
  font-size: 0.86rem;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
}

@media (max-width: 480px) {
  .app { padding: 22px; }
  .task-form { flex-direction: column; }
  .task-form button { width: 100%; }
}
`,
    },
    {
      name: 'script.js',
      language: 'js',
      source: `const form = document.querySelector('.task-form');
const input = document.querySelector('#new-task');
const list = document.querySelector('#task-list');
const count = document.querySelector('#task-count');
const empty = document.querySelector('#empty-state');

let tasks = [];

function render() {
  list.replaceChildren();

  tasks.forEach((task) => {
    const item = document.createElement('li');
    item.className = 'task' + (task.done ? ' is-done' : '');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.setAttribute(
      'aria-label',
      'Mark ' + task.text + ' as ' + (task.done ? 'active' : 'done')
    );
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      render();
    });

    const text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + task.text);
    remove.addEventListener('click', () => {
      tasks = tasks.filter((entry) => entry !== task);
      render();
    });

    item.append(checkbox, text, remove);
    list.append(item);
  });

  count.textContent = String(tasks.length);
  empty.hidden = tasks.length > 0;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  tasks.push({ text, done: false });
  input.value = '';
  input.focus();
  render();
});

render();
`,
    },
  ],
};

export default todoApp;

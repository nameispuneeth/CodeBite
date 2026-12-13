export const DEFAULT_MARKDOWN = `# Hello Markdown

Write Markdown on the **left** and see live output on the **right**.

## Supported Features
- Headings, **bold**, *italic*, ~~strikethrough~~
- Lists & task lists:
  - [x] Live preview
  - [ ] Export \`.md\` file
- Links: [CodeBite](/)

> Blockquotes and \`inline code\` work out of the box.

\`\`\`js
function greet(name) {
  return \`Hello, \${name}!\`;
}
\`\`\`

| Feature | Status |
| :--- | :--- |
| GFM Tables | Ready |
| Code Blocks | Ready |
`;

export const DEFAULT_HTML = `<div class="card">
  <h1>Hello, CodeBite!</h1>
  <p>Edit HTML, CSS, and JS on the left to see live output.</p>
  <button id="countBtn">Clicks: 0</button>
</div>`;

export const DEFAULT_CSS = `body {
  font-family: system-ui, sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  margin: 0;
  background: #f3f4f6;
}

.card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  text-align: center;
}

button {
  margin-top: 1rem;
  padding: 0.6rem 1.2rem;
  border: none;
  border-radius: 6px;
  background: #2563eb;
  color: white;
  font-weight: 600;
  cursor: pointer;
}`;

export const DEFAULT_JS = `let count = 0;
const btn = document.getElementById("countBtn");

btn.addEventListener("click", () => {
  count += 1;
  btn.textContent = \`Clicks: \${count}\`;
});`;

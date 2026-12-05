# CodeNest — Frontend Learning Platform

A responsive, dark-only coding education website inspired by the tutorial + reference + practice format of developer learning platforms. Built with plain HTML, CSS and JavaScript — no framework, build step, backend or account required.

## Run locally

1. Extract `codenest.zip`.
2. Open the `codenest` folder.
3. Double-click `index.html`, or use VS Code + the Live Server extension.
4. Open the site in a modern browser.

No npm install or build command is required.

## Features

- Responsive landing page and mobile navigation
- Tutorial library with 9 learning topics and 69 lessons
- Lesson pages with examples, copy buttons, lesson navigation and completion tracking
- Search overlay with `Ctrl/Cmd + K`, arrow-key navigation and Enter to open
- Quick reference library with filtering
- Multiple-choice practice questions with feedback; each question counts once
- HTML, CSS and JavaScript playground with separate file tabs and a console panel
- Runnable HTML, CSS and JavaScript examples with a live preview; recorded results for the other languages
- Sandboxed live preview, run, refresh, reset, copy and download actions
- Local learning dashboard with progress indicators
- Browser-based developer tools: color picker, text case converter and PX-to-REM
- Printable learning milestone with your name and completed courses (not an accredited certificate)
- LocalStorage persistence for progress, scores and editor contents

## Project structure

```text
codenest/
├── index.html
├── styles.css
├── runner.js
├── app.js
├── README.md
└── assets/
```

## Notes and limitations

- This is a frontend-only demonstration. There is no server, user authentication, cloud sync, admin panel or cross-device progress sync.
- Progress and editor content are stored in the current browser using `localStorage`.
- The playground runs user-authored HTML/CSS/JS in a sandboxed iframe. It is intended for learning and local experimentation, not as a secure production hosting environment.
- The editor is a lightweight textarea-based editor rather than Monaco; it supports editing, tabs, line numbers, keyboard tab indentation, preview and file download.
- The certificate page is a printable learning milestone, not an accredited or externally verifiable credential.
- External font loading is optional; system fallbacks are included.

## Customization

- Add or edit course content in the `lessons` object in `app.js`.
- Add course cards in the `courses` array (lesson counts are calculated automatically).
- For a new CSS or JavaScript lesson, add preview markup to `cssSamples` / `jsSamples`.
- For a new lesson in another language, add its recorded result to `sampleOutput`.
- Add practice questions in the `exercises` array.
- Update colors and responsive styles in `styles.css`.

## Browser support

Designed for current versions of Chrome, Edge, Firefox and Safari. Clipboard and pop-up behavior may depend on browser permissions.

## How previews work

- HTML, CSS and JavaScript examples run in a sandboxed iframe. CSS and JavaScript examples are applied to small sample markup.
- Python, SQL, React, Git, Node.js and TypeScript do not run in the browser. Their lessons show a recorded result instead.
- `localStorage` and `sessionStorage` inside a preview are temporary in-memory stand-ins. Nothing there reaches the app's saved data, and it is cleared on each run.
- The ↗ new-tab preview uses the same sandbox. Forms fire their `submit` handlers, but nothing is sent.
- `runner.js` builds preview documents and delivers console messages only to the code listening to the frame that sent them. It loads before `app.js`.

## Saved data

All keys start with `codenest_`: `completed`, `solvedExercises`, `editorCode`, `loadedExample`, `certName`. Practice scores saved by the earlier `exerciseScore` counter are not carried over, because a number cannot show which questions were solved.

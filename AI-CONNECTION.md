# PUD AI connection setup

PUD Studio now includes an embedded PUD AI chat panel. It needs a small server-side endpoint because a website must never expose an OpenAI API key or GitHub token in browser JavaScript.

## Deploy the backend

1. Deploy this repository to Vercel (or another Node serverless host that supports the `api/assistant.js` function).
2. In the host's project settings, add these environment variables:
   - `OPENAI_API_KEY` — your OpenAI API key.
   - `GITHUB_TOKEN` — a fine-grained GitHub token restricted to `Rohansweb-codexamples/Pud`, with Contents read/write permission.
   - Optional: `GITHUB_OWNER`, `GITHUB_REPO`, `OPENAI_MODEL`, and `ALLOWED_ORIGIN`.
3. Deploy the project. Do not put either secret in HTML, JavaScript, or GitHub.
4. Set `window.PUD_ASSISTANT_ENDPOINT` before the assistant script loads if the API is hosted on a separate domain, for example `https://YOUR-API-DOMAIN/api/assistant`.

## What it does

- The website chat sends the current PUD v1 editor source as context.
- The assistant can return a complete replacement PUD v1 project. The user chooses **Use code in editor** before it changes the editor.
- The backend has a save action that writes to `projects/<slug>/index.pud` in this repository.
- The GitHub token stays on the server. Never expose it to the browser.

## Connect this ChatGPT to the same website

The Game Maker AI plugin is the ChatGPT-side integration. When invoked in ChatGPT, it uses the connected GitHub tools to read and write the same `Rohansweb-codexamples/Pud` repository. That gives this ChatGPT access to the website's source and project files; it does not remotely control a browser tab or bypass GitHub permissions.

## Important hosting note

GitHub Pages serves static files only; it cannot execute `api/assistant.js`. The website's static editor can remain on GitHub Pages, while the API function is deployed to Vercel or another serverless host. The chat panel will report a connection error until its endpoint and server secrets are configured.

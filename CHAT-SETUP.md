# Portfolio AI chat setup

The floating assistant calls `/api/chat`, a serverless function that sends the question to Gemini. The API key stays on the server and is never included in the browser bundle.

1. Create a Gemini API key in Google AI Studio.
2. In the Vercel project settings, add an environment variable named `GEMINI_API_KEY` with that key, then redeploy.
3. For local development, put `GEMINI_API_KEY=your_key_here` in a local `.env` file (it is ignored by Git) and run the project with Vercel's local runtime, such as `vercel dev`, so `/api/chat` is served alongside Vite.

The endpoint accepts POST requests with `{ "message": "..." }`. It limits questions to 500 characters and returns `{ "reply": "..." }`. Without the server environment variable, the widget shows a setup message.

# SpeakSmart

A voice-first viva practice prototype for students explaining projects they actually worked on. The initial target is final-year Indian college students, with English and Telugu speech-input options.

## What works in this prototype

1. Enter a project name and answer five short guided prompts: problem, target users, technologies, workflow and personal contribution. Each prompt can be spoken or typed.
2. Review and edit each transcript. Speech is push-to-talk with a manual Stop, a 60-second maximum per segment, and no automatic reconnect loop.
3. Detect technology terms and explicitly confirm, remove, or add terms. Only confirmed terms are used to create technology-specific questions. Missing brand or stack names can be typed into the technology field or added as a chip.
4. Generate a small set of project-grounded viva questions using local JavaScript rules.
5. Read questions aloud with visible captions.
6. Answer by speaking or typing, edit the transcript, and review practice feedback.
7. Retry a question or continue to a short session summary.

## Run with Docker Compose

Requirements: Docker Desktop with Docker Compose, and internet access for the first nginx image pull.

From the repository root, run:

```powershell
docker compose up
```

Compose builds the nginx image from the Dockerfile when it is not already available. Keep this terminal open while testing. Open:

```text
http://localhost:8080
```

Stop the foreground app with `Ctrl+C`, then run:

```powershell
docker compose down
```

The app is static HTML, CSS and JavaScript served by nginx. It does not need npm, a backend, account, API key, paid AI service or build-time environment variable.

## Microphone and browser notes

- Use a current desktop Chrome or Edge browser for the primary demo.
- Browsers generally allow microphone access on secure origins such as `http://localhost` and HTTPS. A plain HTTP LAN address is not generally a secure context.
- For Android Chrome, use an HTTPS deployment or a tested USB remote-debugging/port-forwarding setup. Android behaviour is best-effort and must be tested on the actual phone and browser.
- The app uses the browser Web Speech API when available. Speech recognition support, language models, voice availability, transcript quality and network requirements vary by browser, operating system, device and language.
- Recognition audio may be processed by the browser vendor or its speech service. This app does not claim offline recognition or end-to-end private speech processing. Do not enter sensitive personal information.
- `en-IN`, `en-US` and `te-IN` are offered as recognition language hints. `en-US` is included as a comparison option, not as a claim that it is more accurate for Indian English. They do not guarantee accurate recognition or reliable Telugu-English code-switching.
- Recognition is push-to-talk. The user manually starts and stops a short segment (maximum 60 seconds). The app calls `stop()` and waits for the browser `onend` event before exposing the completed transcript. It accumulates final results received during that single segment and does not automatically reconnect. If Chrome ends a segment early, the app preserves final results received and asks the student to start another segment. Very recent speech can still be lost by the browser service; users should pause briefly before Stop when possible and review the editable transcript.
- Text entry and transcript editing remain available when recognition is unavailable or inaccurate.

## What the feedback does and does not do

Question generation and feedback use local deterministic JavaScript rules and a small technology dictionary. The feedback looks for selected keywords and basic answer-structure signals, such as purpose, example, personal contribution and result. It does **not** understand the full meaning of an answer, verify technical correctness, grade a viva, or produce a validated accuracy score. A student should correct the transcript and confirm their technology terms before practising.

Questions are generated from the project name, the guided project details and confirmed technology terms. Custom terms can be added, but the generic checks for custom tools are only structural prompts.

## Data and privacy

- No account or backend is used.
- This version keeps the working project and answer text in the current page session; it does not intentionally save a practice history to a server or browser storage.
- The application does not record or store raw audio files. Browser speech recognition may still transmit audio to a remote recognition provider; see the browser notes above.
- Reloading the page clears the current practice session.

## Scope and known limitations

- One short project-viva practice flow, not a complete learning management system.
- English question text and question read-aloud are the primary path. Telugu question translation is not implemented.
- Speech transcript quality for Telugu, technical terms and code-switched speech is not guaranteed.
- Technology term detection is a local phrase/keyword match. The student must confirm the suggested terms.
- The rules are transparent practice prompts, not an AI evaluator or technical fact-checker.
- The current question set is intentionally small and may need manual transcript correction.

## Recognition test notes

Compare the same microphone, room and speaking distance for each run. Record `en-IN`, `en-US` and `te-IN` results separately. Test five short guided answers as well as one longer passage. For Stop timing, run one take with a two-second pause before Stop and another with Stop immediately after the last word. Do not correct transcripts before counting errors in the key terms: SpeakSmart, final-year, viva, personalised, JavaScript, Docker, nginx, speech synthesis and paid AI API.

Wispr Flow is a comparison baseline only; it may use a different engine and text clean-up, and is not an interchangeable engine inside this app. Verify the language setting in the actual Wispr Flow interface available on the device instead of relying on a fixed menu path. If both SpeakSmart and the baseline are poor, investigate the microphone and room before blaming the browser engine.

## Wispr Flow disclosure

Wispr Flow is a development-workflow tool for dictating prompts to a coding agent. It is not integrated into the running application and is not a runtime dependency. Document only actual Wispr Flow use in the build process; do not claim an integration or usage evidence that was not recorded.

## Clean-clone check before submission

From a fresh clone of the public repository, run `docker compose up --build -d`, open `http://localhost:8080`, and verify the main project-to-feedback flow. No secret keys should be required. Also run `docker compose down` when finished.

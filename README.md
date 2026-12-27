# HireReady

A placement practice workspace for Java, backend, frontend and AI roles. Choose a role and answer three questions, then use your review to plan a second attempt.

## Start on Windows

1. Extract the entire ZIP. Use a folder you can write to.
2. Check `java -version` in Command Prompt. Install JDK 21 if needed.
3. Double-click **Start-Windows.bat**. Keep the console open.
4. Wait for “Started HireReady” and open http://localhost:8080 in Chrome. Stop with Ctrl+C.
5. Select **Sign in → Create an account** for a personal history, or stay in guest mode.

If the launcher closes, open Command Prompt in the extracted folder and run
`java -Dserver.address=127.0.0.1 -jar hireready-1.0.jar`.
If port 8080 is busy, append `--server.port=8090` and use http://localhost:8090.

For a quick demo without Java, open HireReady.html in a recent Chrome or Edge browser. Accounts and Gemini are available only with the server. The offline page is a separate guest workspace. Browser settings can restrict local file storage, microphone access and PDF workers. Use localhost if needed.

## First practice session

- Open Questions, choose Java Developer and try answering one question before expanding its guide.
- Start a mock interview. Choose Entry level. Two technical prompts and a behavioural prompt are drawn without replacement in local mode.
- Type your answers or use Speak answer, then Stop listening. Web Speech uses English (India). Your browser may send audio to its provider. HireReady stores the transcript, not a recording.
- Review the feedback and check your progress under Overview. A quiz draws five items from ten. The dashboard charts your last seven quizzes.
- Coding practice offers three Java tasks. Compare your draft against the reference and trace edge cases. The app does not compile submissions.
- Resume review checks exact terms, common headings and possible metrics locally. It reads up to five pages of text PDF or TXT, 5 MB and 20,000 characters. Paste text for scans. No ATS score is claimed. Only findings go into history.

## Data and accounts

Guests share up to 100 reports per browser origin. Signed-in history shows the latest 100 records. Use History → Clear all history to delete all reports for the current account or guest profile. Guest records never migrate. Leaving a practice screen discards unfinished answers. Avoid sensitive personal information.

The default database is an H2 file under ./data. Keep this folder private. Accounts survive restarts. Tokens expire after eight hours and a restart invalidates tokens unless JWT_SECRET is stable. Passwords are hashed with BCrypt. Session tokens are in browser session storage.

For MySQL 8 create an empty database named hireready and a dedicated user with permissions on it. Set environment variables before starting Java. Spring creates the tables on startup.

| Variable | Purpose |
| --- | --- |
| DB_URL | jdbc:mysql://localhost:3306/hireready for local MySQL. For hosted MySQL use your provider’s TLS settings. |
| DB_USER and DB_PASSWORD | Database credentials |
| JWT_SECRET | Random server secret of at least 32 bytes. Use your secret manager. |
| GEMINI_API_KEY | Optional server key for Google Gemini. Never put it in React or Git. |
| GEMINI_MODEL | Default gemini-2.5-flash. Choose an available model supporting JSON output. |
| PORT | Default 8080 |

After configuring Gemini, restart, sign in and tick Use Gemini. The service sends role and level for generation, then questions and transcripts for review. The resume file is never sent. API costs and quotas may apply. If generation fails the app uses built-in questions. Review failure uses the writing checklist. Local feedback checks length and example or outcome cues. It cannot verify correctness. Always verify AI advice too.

## Build or modify

Use JDK 21, Maven 3.9+, Node 24 and npm. Open pom.xml as a project in IntelliJ. In the project root run each command separately.

```sh
cd web
npm ci
npm run build
cd ..
mvn clean package
java -jar target/hireready-1.0.jar
```

The rebuilt JAR is in target. The bundled root JAR is a snapshot. Copy your new JAR over that snapshot to update the Windows launcher. For hot reload run npm run dev inside web with the backend on 8080. Run npm run offline to regenerate web/preview/index.html.

### Code walkthrough

| File | What to explain |
| --- | --- |
| web/src/main.jsx | React state, navigation, dashboard and session completion |
| web/src/practice.jsx | Question bank, microphone lifecycle, scoring and PDF extraction |
| web/src/content.js | Edit role skills, prompts, quizzes and Java exercises |
| web/src/client.js | Browser storage and authenticated fetch requests |
| src/main/java/in/hireready/HireReady.java | Spring Security JWT validation, registration, JDBC and per-user queries |
| src/main/java/in/hireready/Coach.java | Server-only Gemini calls with timeouts and a process-wide request limit |
| src/main/resources/schema.sql | Member and attempt tables |

A useful interview demo is to finish a quiz, reload the page, then sign into a different account. Explain how the server takes the owner from the validated JWT. The browser never selects another user's history. One design trade-off is storing review details as JSON for flexible exercises. Reporting across users would benefit from normalized score fields.

For a local API check run `python tests/smoke.py` against an empty disposable server on 8080. This creates two test accounts. The GitHub Actions workflow builds both layers and runs the check.

## Repository and deployment

The source is ready for a new GitHub repository. Keep .gitignore. Commit the source and workflow, omit local databases, credentials and generated builds. To run locally with Docker use `docker build -t hireready .` then `docker run --rm -p 127.0.0.1:8080:8080 hireready`. Without external storage that container loses its data on removal.

On Render create a Docker web service from the repository root. Configure hosted MySQL and JWT_SECRET as private environment variables. Add the optional Gemini variables only after setting provider spending limits. Set the health check to /api/config. The JAR serves both React and the API on the same origin. A separate frontend host is unnecessary.

This is a portfolio application for local use. Before opening registration publicly, add abuse controls for registration and login, per-user AI quotas, email verification and recovery, backups, retention rules and HTTPS. Review dependency updates. Scores are computed in the browser for practice, not trusted hiring decisions. No public deployment or live Gemini, MySQL or Docker verification is included.

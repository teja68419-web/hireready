import React, { useState, useEffect, useRef } from "react";
import { Mic, Square, Volume2, ArrowRight } from "lucide-react";
import { api, pick } from "./client";
import { Role, Select } from "./forms";
import { roles, questions, behavioral, quiz, problems } from "./content";
async function coach(mode, data) {
  const result = await api("coach/" + mode, data);
  const values = result[mode === "review" ? "feedback" : "questions"];
  if (
    !Array.isArray(values) ||
    values.length !== 3 ||
    !values.every((v) => typeof v === "string" && v.trim() && v.length <= 800)
  )
    throw Error();
  return values;
}
export function Bank({ role, set, nav }) {
  return (
    <>
      <h1>Question bank</h1>
      <section>
        <Role value={role} set={set} />
        <p>Answer aloud first. Open a question to check the key points.</p>
        <button className="primary" onClick={() => nav("mock")}>
          Start mock interview <ArrowRight />
        </button>
        {["Entry level", "Intermediate", "Behavioural"].map((topic, i) => (
          <div key={topic}>
            <h3>{topic}</h3>
            {(i === 2
              ? behavioral
              : questions[role].slice(i * 3, i * 3 + 3)
            ).map(([q, f]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{f}</p>
              </details>
            ))}
          </div>
        ))}
      </section>
    </>
  );
}
function checklist(a) {
  if (a.trim().split(/\s+/).length < 18)
    return "Expand this answer. Explain your reasoning and give one example.";
  if (
    !/\b(example|when|project|instance|implemented|built|used|once|during)\b/i.test(
      a,
    )
  )
    return "Add a concrete example from a project or a test case.";
  if (
    !/\d|\b(result|because|reduced|improved|prevented|verified|tested)\b/i.test(
      a,
    )
  )
    return "Explain the outcome or how you verified your solution.";
  return "Your answer includes signs of detail and evidence. Check its technical accuracy and practise a shorter version.";
}
export function Mock({ ai, finish, target }) {
  const [role, setRole] = useState(target),
    [level, setLevel] = useState("Entry level"),
    [useAI, enable] = useState(false),
    [qs, setQs] = useState([]),
    [answers, save] = useState([]),
    [answer, write] = useState(""),
    [notice, note] = useState(""),
    [busy, wait] = useState(""),
    [listening, listen] = useState(false);
  const mic = useRef(null),
    i = answers.length;
  useEffect(
    () => () => {
      mic.current?.abort();
      window.speechSynthesis?.cancel();
    },
    [],
  );
  async function begin() {
    let batch = [];
    if (useAI) {
      wait("Preparing your questions…");
      try {
        batch = (await coach("questions", { role, level })).map((q) => [q, ""]);
      } catch {
        enable(false);
        note("Gemini unavailable. Using the built-in questions and checklist.");
      }
      wait("");
    }
    if (!batch.length)
      batch = [
        ...pick(
          level === "Entry level"
            ? questions[role].slice(0, 3)
            : questions[role].slice(3),
          2,
        ),
        ...pick(behavioral, 1),
      ];
    setQs(batch);
  }
  function dictate() {
    if (listening) {
      mic.current.stop();
      return;
    }
    window.speechSynthesis?.cancel();
    const Recognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      note(
        "Voice input is unavailable in this browser. Type your answer below.",
      );
      return;
    }
    try {
      const r = (mic.current = new Recognition());
      r.lang = "en-IN";
      r.continuous = true;
      r.onresult = (e) =>
        write(
          (
            answer +
            " " +
            Array.from(e.results, (x) => x[0].transcript).join(" ")
          )
            .trim()
            .slice(0, 1100),
        );
      r.onend = () => listen(false);
      r.onerror = () =>
        note(
          "Could not transcribe audio. Check microphone access or type your response.",
        );
      r.start();
      listen(true);
    } catch {
      listen(false);
      note("Microphone unavailable. Use the text box.");
    }
  }
  async function next() {
    window.speechSynthesis?.cancel();
    const all = [...answers, answer.trim()];
    if (all.length < 3) {
      save(all);
      write("");
      return;
    }
    const details = qs.map(([q, guide], j) => ({
      q,
      a: all[j],
      f: checklist(all[j]) + (guide ? "\n\nAnswer guide · " + guide : ""),
    }));
    let source = "Local writing checklist · Technical correctness unverified";
    if (useAI) {
      wait("Reviewing your answers…");
      try {
        const feedback = await coach("review", {
          role,
          level,
          answers: details.map(({ q, a }) => ({ q, a })),
        });
        feedback.forEach((f, j) => (details[j].f = f));
        source = "Gemini feedback · Verify technical suggestions";
      } catch {
        source = "Gemini unavailable · Local writing checklist only";
      }
    }
    const shortest = all.indexOf(
      [...all].sort((a, b) => a.length - b.length)[0],
    );
    finish(
      role + " interview",
      level + " · " + source,
      details,
      "Revisit question " +
        (shortest + 1) +
        ", your shortest response. " +
        details[shortest].f.split("\n")[0],
    );
  }
  if (busy) return <section>{busy}</section>;
  if (!qs.length)
    return (
      <>
        <h1>Mock interview</h1>
        <section>
          <p>Three questions · Answer in English by typing or speaking.</p>
          <Role value={role} set={setRole} />
          <Select
            label="Difficulty"
            value={level}
            set={setLevel}
            options={["Entry level", "Intermediate"]}
          />
          {ai ? (
            <label>
              <input
                type="checkbox"
                checked={useAI}
                onChange={(e) => enable(e.target.checked)}
              />{" "}
              Use Gemini. Sends role, level and answers to Google.
            </label>
          ) : (
            <p>
              Built-in questions and local writing checklist. Gemini requires a
              configured server and sign-in.
            </p>
          )}
          <p>Answers are saved in history. Leave out private details.</p>
          <button className="primary" onClick={begin}>
            Begin interview <ArrowRight />
          </button>
        </section>
      </>
    );
  return (
    <section>
      <b className="tag">
        {role} · {i + 1} / 3
      </b>
      <progress value={i + 1} max="3" />
      <h2>{qs[i][0]}</h2>
      <div className="actions">
        <button
          disabled={listening}
          onClick={() => {
            if (!window.speechSynthesis)
              return note("Speech playback unavailable.");
            speechSynthesis.cancel();
            speechSynthesis.speak(new SpeechSynthesisUtterance(qs[i][0]));
          }}
        >
          <Volume2 /> Read aloud
        </button>
        <button onClick={dictate}>
          {listening ? (
            <>
              <Square /> Stop listening
            </>
          ) : (
            <>
              <Mic /> Speak answer
            </>
          )}
        </button>
      </div>
      <small>Speech recognition may send audio to your browser provider.</small>
      {notice && <p role="status">{notice}</p>}
      <label>
        Your answer
        <textarea
          readOnly={listening}
          rows="7"
          maxLength={1100}
          value={answer}
          onChange={(e) => write(e.target.value)}
          placeholder="Explain your approach and give a concrete example…"
        />
      </label>
      <div className="between">
        <small>{answer.length} / 1100</small>
        <button
          className="primary"
          disabled={!answer.trim() || listening}
          onClick={next}
        >
          {i === 2 ? "Review answers" : "Next question"} <ArrowRight />
        </button>
      </div>
    </section>
  );
}
export function Quiz({ finish }) {
  const [batch] = useState(() => pick(quiz, 5)),
    [answers, save] = useState([]),
    [choice, choose] = useState(null);
  const i = answers.length,
    [q, opts] = batch[i];
  function next() {
    let all = [...answers, choice];
    if (i < 4) {
      save(all);
      choose(null);
      return;
    }
    const details = batch.map(([q, o, c, f], j) => ({
      q,
      a: o[all[j]],
      f: (all[j] === c ? "Correct. " : "Correct answer · " + o[c] + ". ") + f,
    }));
    let wrong = batch.findIndex((v, j) => v[2] !== all[j]);
    finish(
      "Technical quiz",
      batch.filter((v, j) => v[2] === all[j]).length + " / 5 correct",
      details,
      wrong < 0
        ? "Try a timed mock interview and explain one concept aloud."
        : "Review question " + (wrong + 1) + ". " + batch[wrong][3],
    );
  }
  return (
    <section>
      <b className="tag">TECHNICAL QUIZ · {i + 1} / 5</b>
      <progress value={i + 1} max="5" />
      <h2>{q}</h2>
      {opts.map((x, j) => (
        <button
          key={j}
          aria-pressed={choice === j}
          className="option"
          onClick={() => choose(j)}
        >
          {"ABCD"[j]} &nbsp; {x}
        </button>
      ))}
      <button disabled={choice === null} className="primary" onClick={next}>
        {i === 4 ? "See results" : "Next question"} <ArrowRight />
      </button>
    </section>
  );
}
export function Code({ finish }) {
  const [idx, set] = useState(0),
    [draft, write] = useState(["", "", ""]);
  const [name, q, examples, signature, solution, hint] = problems[idx];
  return (
    <>
      <h1>Coding practice</h1>
      <section>
        <Select
          label="Java problem"
          options={problems.map((p) => p[0])}
          value={name}
          set={(x) => set(problems.findIndex((p) => p[0] === x))}
        />
        <p>{q}</p>
        <pre>{examples}</pre>
        <label>
          {signature}
          <textarea
            spellCheck="false"
            className="editor"
            value={draft[idx]}
            rows="9"
            maxLength={4000}
            placeholder="// Write the method body"
            onChange={(e) =>
              write(draft.map((s, i) => (idx === i ? e.target.value : s)))
            }
          />
        </label>
        <p>
          Self-review only. Your code is saved for comparison and is never
          executed.
        </p>
        <button
          className="primary"
          disabled={!draft[idx].trim()}
          onClick={() =>
            finish(
              name,
              "Java · Self-review",
              [
                { q: signature, a: draft[idx], f: "Reference solution" },
                { q: "Compare your approach", a: solution, f: hint },
              ],
              "Trace both solutions with these cases. " + examples,
            )
          }
        >
          Compare solution <ArrowRight />
        </button>
      </section>
    </>
  );
}
export function Resume({ finish }) {
  const [role, set] = useState("Java Developer"),
    [text, write] = useState(""),
    [message, note] = useState(""),
    [busy, wait] = useState(false);
  async function load(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    write("");
    wait(true);
    note("");
    try {
      if (file.size > 5000000) throw Error();
      let content = "";
      if (file.name.toLowerCase().endsWith(".pdf")) {
        const pdf = await import("pdfjs-dist");
        pdf.GlobalWorkerOptions.workerSrc = (
          await import("pdfjs-dist/build/pdf.worker.min.mjs?url")
        ).default;
        const doc = await pdf.getDocument({
          data: await file.arrayBuffer(),
          isEvalSupported: false,
        }).promise;
        for (let i = 1; i <= Math.min(5, doc.numPages); i++) {
          const page = await doc.getPage(i);
          content +=
            (await page.getTextContent()).items.map((t) => t.str).join(" ") +
            "\n";
        }
        await doc.destroy();
      } else content = await file.text();
      if (content.trim().length < 50) throw Error();
      write(content.slice(0, 20000));
    } catch {
      note(
        "Cannot extract text. Use a text-based PDF or paste your resume below.",
      );
    } finally {
      wait(false);
    }
  }
  function review() {
    const words = " " + text.toLowerCase().replace(/[^a-z0-9-]+/g, " ") + " ";
    const has = (t) => words.includes(" " + t + " ");
    const skills = roles[role],
      found = skills.filter(has),
      missing = skills.filter((t) => !has(t));
    const sections = ["education", "skills", "projects", "experience"].filter(
      (t) => !has(t),
    );
    const evidence =
      /\d+\s*(%|ms\b|users\b|requests\b|seconds\b|records\b)/i.test(text);
    finish(
      role + " resume",
      found.length +
        " of " +
        skills.length +
        " suggested terms found · Keyword checklist",
      [
        {
          q: "Skills mentioned",
          a: found.join(", ") || "None detected",
          f: missing.length
            ? "Consider these only if you have used them · " +
              missing.join(", ")
            : "Explain where you applied each skill.",
        },
        {
          q: "Section labels",
          f: sections.length
            ? "Check these missing headings where relevant · " +
              sections.join(", ")
            : "All four common headings found.",
        },
        {
          q: "Project evidence",
          f: evidence
            ? "A possible metric was detected. Explain how you measured it."
            : "Describe a verified result, such as the number of records processed or tests passed.",
        },
      ],
      missing.length
        ? "Choose one relevant topic such as " +
            missing[0] +
            " and build a small example before adding it to your resume."
        : "Practise explaining a project decision and its measurable impact.",
    );
  }
  return (
    <>
      <h1>Resume review</h1>
      <section>
        <Role value={role} set={set} />
        <p>
          Local keyword check, not an ATS prediction. Only the findings are
          saved. Remove any private details.
        </p>
        <label>
          PDF or TXT · 5 MB, first 5 pages
          <input
            type="file"
            accept=".pdf,.txt"
            onChange={load}
            disabled={busy}
          />
        </label>
        <p role="status">{busy ? "Reading file…" : message}</p>
        <label>
          Resume text · 50–20,000 characters
          <textarea
            rows="8"
            disabled={busy}
            value={text}
            maxLength={20000}
            onChange={(e) => write(e.target.value)}
            placeholder="Paste your resume here…"
          />
        </label>
        <button
          disabled={busy || text.trim().length < 50}
          className="primary"
          onClick={review}
        >
          Review resume <ArrowRight />
        </button>
      </section>
    </>
  );
}

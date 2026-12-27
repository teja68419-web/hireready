import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  ChevronLeft,
  FileText,
  CodeXml,
  ListChecks,
  CalendarDays,
  Check,
  UserRound,
  LogOut,
  BarChart3,
} from "lucide-react";
import "@fontsource-variable/manrope/index.css";
import "./style.css";
import Landscape from "./Landscape";
import { Bank, Mock, Quiz, Code, Resume } from "./practice";
import { standalone, session, api, day, date, read, cache } from "./client";

const tracks = [
  [
    "Resume review",
    "Find missing skills and sharpen your project bullets.",
    FileText,
    "resume",
    "PDF or text",
  ],
  [
    "Technical quiz",
    "Check your fundamentals with five quick questions.",
    ListChecks,
    "quiz",
    "5 questions",
  ],
  [
    "Coding practice",
    "Work through Java problems and compare solutions.",
    CodeXml,
    "code",
    "3 problems",
  ],
];
function App() {
  const [target, setTarget] = useState("Java Developer");
  const [page, go] = useState("home"),
    [member, login] = useState(standalone ? null : session()),
    [items, setItems] = useState(member ? [] : read("guest", [])),
    [report, show] = useState(null),
    [note, warn] = useState(""),
    [ai, allow] = useState(false),
    [busy, lock] = useState(false);
  function nav(p) {
    warn("");
    go(p);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    if (!standalone)
      api("config")
        .then((x) => allow(x.ai))
        .catch(() => warn("Server offline. Guest practice is available."));
  }, []);
  useEffect(() => {
    let active = true;
    if (member)
      api("history")
        .then((x) => {
          if (active) setItems(x);
        })
        .catch((e) => {
          if (active) {
            account(null);
            warn("History unavailable. Sign in again to reconnect.");
          }
        });
    return () => {
      active = false;
    };
  }, [member]);
  function account(m) {
    if (m) sessionStorage.setItem("member", JSON.stringify(m));
    else sessionStorage.removeItem("member");
    login(m);
    setItems(m ? [] : read("guest", []));
    show(null);
    nav("home");
  }
  async function finish(title, summary, details, next, kind = page) {
    const item = { title, summary, details, next, kind, date: Date.now() };
    lock(true);
    let msg = "";
    try {
      const list = [item, ...items].slice(0, 100);
      if (member) await api("history", item);
      else if (!cache("guest", list))
        msg = "Storage unavailable. This report is temporary.";
      setItems(list);
    } catch (e) {
      msg = "Could not save this report. " + e.message;
    } finally {
      lock(false);
    }
    show(item);
    nav("report");
    warn(msg);
  }
  async function clear() {
    if (
      !confirm(
        "Delete all practice history for this " +
          (member ? "account" : "browser") +
          "?",
      )
    )
      return;
    try {
      if (member) await api("history", null, "DELETE");
      else if (!cache("guest", [])) throw Error("Unable to clear storage.");
      setItems([]);
      show(null);
    } catch (e) {
      warn(e.message);
    }
  }
  function list(rows) {
    return rows.length ? (
      rows.map((x, i) => (
        <button
          key={i}
          className="row"
          onClick={() => {
            show(x);
            nav("report");
          }}
        >
          <span>
            <strong>{x.title}</strong>
            <small>
              {x.summary} · {date(x.date)}
            </small>
          </span>
          <ChevronRight />
        </button>
      ))
    ) : (
      <p>Your first completed session will appear here.</p>
    );
  }
  const today = new Date(),
    days = Array.from(
      { length: 7 },
      (_, i) =>
        new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate() - 6 + i,
        ),
    );
  const active = days.map(
    (d) => items.filter((x) => day(x.date) === day(d)).length,
  );
  const last = items[0];
  const scores = items
    .filter((x) => x.kind === "quiz")
    .slice(0, 7)
    .reverse();
  const practice = page === "practice";
  return (
    <>
      <header>
        <div className="wrap top">
          <button className="brand" onClick={() => nav("home")}>
            <i>
              <AudioLines size={24} />
            </i>
            HireReady
          </button>
          <nav>
            {[
              ["home", "Overview"],
              ["practice", "Questions"],
              ["history", "History"],
            ].map(([p, name]) => (
              <button
                key={p}
                className={
                  page === p ||
                  (p === "practice" && practice) ||
                  (p === "history" && page === "report")
                    ? "active"
                    : ""
                }
                onClick={() => nav(p)}
              >
                {name}
              </button>
            ))}
          </nav>
          <button className="account" onClick={() => nav("account")}>
            <UserRound />
            {member
              ? member.email.split("@")[0].slice(0, 14)
              : standalone
                ? "Guest"
                : "Sign in"}
          </button>
        </div>
      </header>
      <main className={"wrap " + (page !== "home" ? "compact" : "")}>
        {note && <p role="alert">{note}</p>}
        {busy ? (
          <section>Saving your review…</section>
        ) : (
          <>
            {page === "home" ? (
              <>
                <div className="between intro">
                  <h1>{"Your workspace"}</h1>
                  <span>
                    <CalendarDays />
                    {today.toLocaleDateString("en-GB", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })}
                  </span>
                </div>
                <section className="hero">
                  <Landscape />
                  <div className="copy">
                    <b className="tag">
                      <AudioLines /> MOCK INTERVIEW
                    </b>
                    <h2>
                      Practise your next
                      <br />
                      interview.
                    </h2>
                    <p>
                      Choose a role, answer three questions and
                      <br className="wide" /> get feedback you can use.
                    </p>
                    <button className="primary" onClick={() => nav("mock")}>
                      Start mock interview <ArrowRight />
                    </button>
                  </div>
                </section>
                <div className="columns">
                  <div>
                    <h3>Practice tools</h3>
                    <div className="tools">
                      {tracks.map(([name, desc, Icon, p, time]) => (
                        <button
                          key={p}
                          className={"tile " + p}
                          onClick={() => nav(p)}
                        >
                          <div className="between">
                            <i>
                              <Icon />
                            </i>
                            <ArrowUpRight />
                          </div>
                          <strong>{name}</strong>
                          <p>{desc}</p>
                          <small>{time}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3>Last 7 days</h3>
                    <section className="week">
                      <div className="between">
                        <strong>
                          {active.reduce((a, b) => a + b, 0)} sessions
                        </strong>
                        <BarChart3 />
                      </div>
                      <div className="days">
                        {days.map((d, i) => (
                          <div key={i}>
                            <small>{day(d)[0]}</small>
                            <span
                              className={
                                active[i] ? "done" : i === 6 ? "today" : ""
                              }
                            >
                              {active[i] ? <Check /> : d.getDate()}
                            </span>
                          </div>
                        ))}
                      </div>
                      <small>
                        {active.filter(Boolean).length} of 7 days active
                      </small>
                    </section>
                  </div>
                </div>
                {!!scores.length && (
                  <>
                    <h3>Quiz performance</h3>
                    <section className="trend">
                      {scores.map((x, i) => (
                        <div key={i}>
                          <strong>{parseInt(x.summary)}/5</strong>
                          <span
                            style={{ height: 5 + parseInt(x.summary) * 12 }}
                          />
                          <small>{date(x.date).slice(0, 6)}</small>
                        </div>
                      ))}
                    </section>
                  </>
                )}
                {last && (
                  <>
                    <h3>Suggested next step</h3>
                    <section>
                      <p>{last.next}</p>
                      <button className="link" onClick={() => nav(last.kind)}>
                        Practise again <ArrowRight />
                      </button>
                    </section>
                  </>
                )}
                {page === "home" && (
                  <>
                    <div className="between">
                      <h3>Recent activity</h3>
                      <button className="link" onClick={() => nav("history")}>
                        View history <ArrowRight />
                      </button>
                    </div>
                    <section>{list(items.slice(0, 3))}</section>
                  </>
                )}
              </>
            ) : (
              <>
                <button className="back" onClick={() => nav("home")}>
                  <ChevronLeft /> Overview
                </button>
                {page === "account" &&
                  (member || standalone ? (
                    <section>
                      <h2>{member?.email || "Guest workspace"}</h2>
                      <p>
                        {member
                          ? "Your history is saved to your account."
                          : "History is stored in this browser when available. Run the full app for accounts and optional Gemini feedback."}
                      </p>
                      {member && (
                        <button
                          className="primary"
                          onClick={() => account(null)}
                        >
                          <LogOut /> Sign out
                        </button>
                      )}
                    </section>
                  ) : (
                    <Auth account={account} />
                  ))}
                {page === "history" && (
                  <>
                    <h1>Practice history</h1>
                    <p>
                      {member
                        ? "Showing your latest 100 sessions."
                        : "Guest history stays in this browser. Anyone using this profile can read it."}
                    </p>
                    <section>{list(items)}</section>
                    {!!items.length && (
                      <button className="back" onClick={clear}>
                        Clear all history
                      </button>
                    )}
                  </>
                )}
                {page === "practice" && (
                  <Bank role={target} set={setTarget} nav={nav} />
                )}
                {page === "mock" && (
                  <Mock target={target} ai={ai && member} finish={finish} />
                )}
                {page === "quiz" && <Quiz finish={finish} />}
                {page === "resume" && <Resume finish={finish} />}
                {page === "code" && <Code finish={finish} />}
                {page === "report" && (
                  <>
                    <b className="tag">SESSION REVIEW · {date(report.date)}</b>
                    <h1>{report.title}</h1>
                    <p>{report.summary}</p>
                    <section className="suggest">
                      <strong>Next step</strong>
                      <p>{report.next}</p>
                    </section>
                    {report.details.map(({ q, a, f }, i) => (
                      <section key={i}>
                        <strong>
                          {i + 1}. {q}
                        </strong>
                        {a && <pre>{a}</pre>}
                        <p className="feedback">{f}</p>
                      </section>
                    ))}
                    <button
                      className="primary"
                      onClick={() => nav(report.kind)}
                    >
                      Practise again <ArrowRight />
                    </button>{" "}
                    <button className="back" onClick={() => nav("history")}>
                      History
                    </button>
                  </>
                )}
              </>
            )}
          </>
        )}
      </main>
      <footer className="wrap">
        HireReady &nbsp; / &nbsp;{" "}
        {member
          ? "Account workspace"
          : "Guest workspace · History saved on this device"}
      </footer>
    </>
  );
}

function Auth({ account }) {
  const [create, toggle] = useState(false),
    [msg, set] = useState("");
  async function submit(e) {
    e.preventDefault();
    set("Please wait…");
    try {
      account(
        await api(
          create ? "register" : "login",
          Object.fromEntries(new FormData(e.target)),
        ),
      );
    } catch (e) {
      set(e.message);
    }
  }
  return (
    <section>
      <h2>{create ? "Create account" : "Sign in"}</h2>
      <p>
        Save new sessions to your account. Guest sessions stay separate on this
        device.
      </p>
      <form onSubmit={submit}>
        <label>
          Email
          <input required name="email" type="email" />
        </label>
        <label>
          Password
          <input
            required
            minLength={8}
            maxLength={72}
            type="password"
            name="password"
            placeholder="At least 8 characters"
          />
        </label>
        <button className="primary">{create ? "Register" : "Sign in"}</button>
        <p role="status">{msg}</p>
      </form>
      <button
        className="link"
        onClick={() => {
          toggle(!create);
          set("");
        }}
      >
        {create ? "Already registered? Sign in" : "Create an account"}
      </button>
    </section>
  );
}
createRoot(document.getElementById("root")).render(<App />);

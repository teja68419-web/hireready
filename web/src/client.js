export const standalone = import.meta.env.MODE === "offline";
export const pick = (list, n) => {
  let pool = [...list];
  return Array.from(
    { length: n },
    () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
  );
};
export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function cache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
export const day = (t) => new Date(t).toDateString();
export const date = (t) =>
  new Date(t).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export const session = () => {
  try {
    return JSON.parse(sessionStorage.getItem("member"));
  } catch {
    return null;
  }
};
export async function api(path, data, method = data ? "POST" : "GET") {
  const res = await fetch("/api/" + path, {
    method,
    signal: AbortSignal.timeout(path.startsWith("coach/") ? 110000 : 35000),
    headers: {
      "Content-Type": "application/json",
      Authorization:
        session() && !["login", "register", "config"].includes(path)
          ? "Bearer " + session().token
          : "",
    },
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!res.ok)
    throw Error(
      {
        401: "Sign in again or check your credentials.",
        409: "Email already registered. Try signing in.",
        400: "Check your email and password (8–72 bytes).",
      }[res.status] || "Service unavailable. Please try again.",
    );
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// API base URL: localhost in dev, reverse-proxied path in production.
const getApiBaseUrl = () => {
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  if (
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
  ) {
    return "http://localhost:8082";
  }
  return "https://ibsdo.com/gpbs-survey-api";
};

export const API_BASE_URL = getApiBaseUrl();

export async function submitSurvey(email, selections) {
  const res = await fetch(`${API_BASE_URL}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, selections }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Submit failed");
  return data;
}

export async function fetchResults(passcode) {
  const res = await fetch(`${API_BASE_URL}/results`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ passcode }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load results");
  return data;
}

export function exportUrl(passcode) {
  return `${API_BASE_URL}/export?passcode=${encodeURIComponent(passcode)}`;
}

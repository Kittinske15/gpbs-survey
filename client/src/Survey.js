import React, { useState } from "react";
import { topics } from "./data/topics";
import { submitSurvey } from "./api";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Survey() {
  const [selected, setSelected] = useState([]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const toggle = (id) => {
    setError("");
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (selected.length === 0) {
      setError("กรุณาเลือกอย่างน้อย 1 หัวข้อ / Please select at least one topic.");
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError("กรุณากรอกอีเมลให้ถูกต้อง / Please enter a valid email.");
      return;
    }

    const selections = topics
      .filter((t) => selected.includes(t.id))
      .map((t) => ({ id: t.id, title: t.title }));

    setSubmitting(true);
    try {
      await submitSurvey(email.trim(), selections);
      setDone(true);
    } catch (err) {
      setError(err.message || "ส่งข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="thanks-card">
        <div className="thanks-check">✓</div>
        <h2>ขอบคุณสำหรับความคิดเห็น!</h2>
        <p>
          เราได้รับคำตอบของคุณเรียบร้อยแล้ว
          จะนำไปจัด Webinar ที่ตรงกับความสนใจของคุณต่อไป
        </p>
        <button
          className="btn-secondary"
          onClick={() => {
            setDone(false);
            setSelected([]);
            setEmail("");
          }}
        >
          ส่งคำตอบใหม่อีกครั้ง
        </button>
      </div>
    );
  }

  return (
    <form className="survey" onSubmit={handleSubmit}>
      <h2 className="section-title">เลือกหัวข้อที่สนใจ</h2>

      <div className="topic-list">
        {topics.map((t) => {
          const active = selected.includes(t.id);
          return (
            <label
              key={t.id}
              className={`topic-card ${active ? "topic-card-active" : ""}`}
            >
              <input
                type="checkbox"
                checked={active}
                onChange={() => toggle(t.id)}
              />
              <span className="topic-check" aria-hidden>
                {active ? "✓" : ""}
              </span>
              <span className="topic-body">
                <span className="topic-title">{t.title}</span>
                <span className="topic-tagline">{t.tagline}</span>
              </span>
            </label>
          );
        })}
      </div>

      <div className="email-row">
        <label className="email-label" htmlFor="email">
          อีเมลของคุณ / Your email
        </label>
        <input
          id="email"
          type="email"
          className="email-input"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
        />
      </div>

      {error && <p className="form-error">{error}</p>}

      <button className="btn-primary" type="submit" disabled={submitting}>
        {submitting ? "กำลังส่ง…" : "ส่งคำตอบ / Submit"}
      </button>
    </form>
  );
}

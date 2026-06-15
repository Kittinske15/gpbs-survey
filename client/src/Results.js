import React, { useState } from "react";
import { fetchResults, exportUrl } from "./api";

export default function Results() {
  const [passcode, setPasscode] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await fetchResults(passcode);
      setData(result);
    } catch (err) {
      setError(err.message || "Failed to load results");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  if (!data) {
    return (
      <form className="passcode-card" onSubmit={load}>
        <h2 className="section-title">Admin · ดูผลโหวต</h2>
        <p className="muted">กรอกรหัสผ่านเพื่อดูผลและส่งออกข้อมูล</p>
        <input
          type="password"
          className="email-input"
          placeholder="Passcode"
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
          autoFocus
        />
        {error && <p className="form-error">{error}</p>}
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? "กำลังโหลด…" : "ดูผล / View results"}
        </button>
      </form>
    );
  }

  const maxCount = data.counts.reduce((m, c) => Math.max(m, c.count), 0) || 1;

  return (
    <div className="results">
      <div className="results-head">
        <div className="stat">
          <span className="stat-num">{data.total}</span>
          <span className="stat-label">ผู้ตอบทั้งหมด</span>
        </div>
        <a
          className="btn-secondary"
          href={exportUrl(passcode)}
          target="_blank"
          rel="noreferrer"
        >
          ⤓ Export CSV
        </a>
      </div>

      <h2 className="section-title">คะแนนโหวตแต่ละหัวข้อ</h2>
      <div className="bars">
        {data.counts.length === 0 && (
          <p className="muted">ยังไม่มีคำตอบ</p>
        )}
        {data.counts.map((c) => (
          <div className="bar-row" key={c.id}>
            <div className="bar-label">{c.title}</div>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ width: `${(c.count / maxCount) * 100}%` }}
              />
            </div>
            <div className="bar-count">{c.count}</div>
          </div>
        ))}
      </div>

      <h2 className="section-title">รายชื่อผู้ตอบ</h2>
      <div className="table-wrap">
        <table className="resp-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>หัวข้อที่เลือก</th>
              <th>เวลาที่ตอบ</th>
            </tr>
          </thead>
          <tbody>
            {data.responses.map((r) => (
              <tr key={r.id}>
                <td>{r.email}</td>
                <td>{(r.selections || []).map((s) => s.title).join(", ")}</td>
                <td>{new Date(r.submittedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

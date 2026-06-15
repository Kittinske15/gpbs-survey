import React, { useEffect, useState } from "react";
import "./App.css";
import Survey from "./Survey";
import Results from "./Results";

// Lightweight hash routing so it works under an Apache Alias with no SPA
// rewrite rules: #results shows the admin page, anything else shows the survey.
function isResultsHash() {
  return window.location.hash.replace(/^#\/?/, "") === "results";
}

export default function App() {
  const [showResults, setShowResults] = useState(isResultsHash());

  useEffect(() => {
    const onHashChange = () => setShowResults(isResultsHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-inner">
          <div className="brand">
            <img
              className="brand-logo"
              src={process.env.PUBLIC_URL + "/gpbs-logo.png"}
              alt="GPBS — Global Pro Business Solutions"
            />
            <span className="brand-divider" />
            <span className="brand-sub">Webinar Survey</span>
          </div>
          {!showResults ? (
            <>
              <h1 className="hero-title">
                อยากฟัง Webinar หัวข้อไหนมากที่สุด?
              </h1>
              <p className="hero-text">
                ช่วยเลือกหัวข้อที่คุณสนใจ (เลือกได้มากกว่า 1 ข้อ)
                แล้วใส่อีเมลของคุณ เพื่อให้เราจัด Webinar ที่ตรงใจคุณที่สุด
              </p>
            </>
          ) : (
            <>
              <h1 className="hero-title">Survey Results</h1>
              <p className="hero-text">สรุปผลการโหวตหัวข้อ Webinar</p>
            </>
          )}
        </div>
      </header>

      <main className="content">
        {showResults ? <Results /> : <Survey />}
      </main>

      <footer className="footer">
        <span>© {new Date().getFullYear()} GPBS · Webinar Topic Survey</span>
      </footer>
    </div>
  );
}

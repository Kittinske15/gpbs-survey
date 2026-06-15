# GPBS Webinar Survey

A simple survey that asks customers which webinar topics they'd most like to
hear about. Customers pick one or more topics and leave their email. A
passcode-protected admin page shows the vote tally and exports responses to CSV.

- **Frontend:** React (Create React App), GPBS blue theme, bilingual TH/EN labels.
- **Backend:** Express, responses stored in a JSON file (no database).

## Project layout

```
gpbs-survey/
├── client/                 React app (the survey + #results admin page)
│   ├── src/
│   │   ├── App.js          hash routing: survey vs. #results
│   │   ├── Survey.js       the public survey form
│   │   ├── Results.js      passcode-protected results + CSV export
│   │   ├── api.js          API base URL + fetch helpers
│   │   └── data/topics.js  the 5 webinar topics (edit here)
│   └── package.json        homepage = /gpbs-survey
├── server/                 Express API
│   ├── app.js              /submit, /results, /export
│   ├── .env.example        PORT + ADMIN_PASSCODE
│   └── data/responses.json created at runtime (git-ignored)
└── GPBS_SURVEY_DEPLOY_NOTES.md
```

## Run locally

```powershell
# install everything
npm run install-all

# terminal 1 — API on http://localhost:8082
cd server
copy .env.example .env
npm start

# terminal 2 — app on http://localhost:3000
cd client
npm start
```

In dev, the client auto-targets `http://localhost:8082`. The survey is at
`http://localhost:3000/` and the admin page at `http://localhost:3000/#results`
(default passcode `gpbs-survey-2026` — change it in `server/.env`).

## Build for production

```powershell
cd client
npm run build
```

See [GPBS_SURVEY_DEPLOY_NOTES.md](./GPBS_SURVEY_DEPLOY_NOTES.md) for the full
deploy to `ibsdo.com`.

## Editing the topics

Edit `client/src/data/topics.js` and rebuild. Current topics:

1. **AI Skill Gap Analysis** — Identify the Skills Your Workforce Will Need Tomorrow
2. **AI Churn Prediction** — Predict Employee Turnover Before It Happens
3. **Agentic AI @ Work** — When AI Becomes Your Digital Employee
4. **AI Workforce Productivity** — Measure, Improve, and Transform Workforce Performance with AI
5. **AI Learning & Career Path Recommendation** — Personalize Learning and Career Growth for Every Employee

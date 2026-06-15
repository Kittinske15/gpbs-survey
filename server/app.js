require('dotenv').config()
const express = require('express')
const cors = require('cors')
const fs = require('fs')
const path = require('path')

const app = express()
const PORT = process.env.PORT || 8082
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || 'gpbs-survey-2026'

app.use(cors())
app.use(express.json())

// --- Simple JSON-file storage (no database needed for a lightweight survey) ---
const DATA_DIR = path.join(__dirname, 'data')
const DATA_FILE = path.join(DATA_DIR, 'responses.json')

function ensureStore() {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
    if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8')
}

function readResponses() {
    ensureStore()
    try {
        return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
    } catch (err) {
        console.error('Failed to read responses file, starting fresh:', err.message)
        return []
    }
}

function writeResponses(responses) {
    ensureStore()
    fs.writeFileSync(DATA_FILE, JSON.stringify(responses, null, 2), 'utf8')
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Health check
app.get('/', function (req, res) {
    res.json({ status: 'ok', service: 'gpbs-survey-api' })
})

// Submit a survey response. Body: { email, selections: [{ id, title }] }
// Re-submitting with the same email overwrites the previous answer.
app.post('/submit', function (req, res) {
    const { email, selections } = req.body || {}

    if (!email || !EMAIL_RE.test(String(email).trim())) {
        return res.status(400).json({ status: 'error', message: 'Please provide a valid email address.' })
    }
    if (!Array.isArray(selections) || selections.length === 0) {
        return res.status(400).json({ status: 'error', message: 'Please select at least one topic.' })
    }

    const cleanEmail = String(email).trim().toLowerCase()
    const cleanSelections = selections
        .filter(s => s && s.id != null)
        .map(s => ({ id: String(s.id), title: String(s.title || '') }))

    const responses = readResponses()
    const existingIndex = responses.findIndex(r => r.email === cleanEmail)
    const record = {
        id: existingIndex >= 0 ? responses[existingIndex].id : responses.length + 1,
        email: cleanEmail,
        selections: cleanSelections,
        submittedAt: new Date().toISOString(),
    }

    if (existingIndex >= 0) {
        responses[existingIndex] = record
    } else {
        responses.push(record)
    }
    writeResponses(responses)

    res.json({ status: 'ok', updated: existingIndex >= 0 })
})

// Aggregate results (passcode-protected). Body: { passcode }
app.post('/results', function (req, res) {
    const { passcode } = req.body || {}
    if (passcode !== ADMIN_PASSCODE) {
        return res.status(401).json({ status: 'error', message: 'Incorrect passcode.' })
    }

    const responses = readResponses()
    const counts = {}
    responses.forEach(r => {
        (r.selections || []).forEach(s => {
            if (!counts[s.id]) counts[s.id] = { id: s.id, title: s.title, count: 0 }
            counts[s.id].count += 1
        })
    })

    res.json({
        status: 'ok',
        total: responses.length,
        counts: Object.values(counts).sort((a, b) => b.count - a.count),
        responses: responses
            .slice()
            .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)),
    })
})

// CSV export (passcode-protected). GET /export?passcode=...
app.get('/export', function (req, res) {
    if (req.query.passcode !== ADMIN_PASSCODE) {
        return res.status(401).json({ status: 'error', message: 'Incorrect passcode.' })
    }

    const responses = readResponses()
    const esc = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`
    const rows = [['email', 'topics', 'submitted_at'].map(esc).join(',')]
    responses.forEach(r => {
        const topics = (r.selections || []).map(s => s.title).join('; ')
        rows.push([esc(r.email), esc(topics), esc(r.submittedAt)].join(','))
    })
    const csv = '﻿' + rows.join('\r\n') // BOM so Excel reads UTF-8 (Thai) correctly

    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename="gpbs-survey-responses.csv"')
    res.send(csv)
})

app.listen(PORT, function () {
    console.log('GPBS Survey API listening on port ' + PORT)
})

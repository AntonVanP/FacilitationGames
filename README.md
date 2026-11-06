# FacilitatePlay 🎲🚀

A modern, real-time multiplayer web platform for workshop facilitators and participants. Facilitators can host structured collaborative activities, automatically assign secret roles, guide participants through timed phases, and facilitate a deep debrief with actionable takeaways.

Includes an intuitive **Game Builder Studio** allowing facilitators to design and share custom workshop activities without writing code.

---

## 🌟 Key Features

### 1. Facilitator Cockpit (Host)
- **Instant Room Creation**: Generates a 6-character room code (e.g. `WORK-492`), shareable link, and direct QR code for quick mobile camera scanning.
- **Live Participant Roster**: Live updates as attendees join from phones or laptops.
- **Smart Role Assignment**: One-click automatic distribution of secret personas and starting resources.
- **Synchronized Pacing**: Master countdown timer (Play/Pause, +1m, -1m) and forward/backward phase transitions.
- **Live Submission & Trade Matrix**: View participant responses, dot votes, dilemma decisions, and peer-to-peer trade activity in real time.
- **Broadcast Banner**: Flash instant announcements across all participant screens.
- **Projector Debrief Mode**: High-contrast, large-format outcome screen to project onto the room screen, revealing hidden agendas and discussion questions.

### 2. Participant Experience (Mobile & Desktop)
- **Frictionless Entry**: No account or password required. Enter nickname and pick an avatar.
- **Confidential Persona Card**: Floating badge and expandable drawer showing private briefing, secret agenda, and role objectives.
- **Dynamic Phase Interactions**:
  - *Idea & Note Submissions*: Submit proposals matching persona.
  - *Priority Dot Voting*: Distribute dot votes across ideas.
  - *Resource Trading Desk*: Propose and accept bilateral token exchanges in real time.
  - *Dilemma Decisions*: Vote on strategic team dilemmas (e.g. cooperate vs defend).
- **Session Reconnection**: Reconnecting or reloading a phone browser preserves the participant's assigned role and progress.

### 3. Generic Game Builder Studio
- **Visual 4-Step Wizard**:
  1. *Essentials*: Title, tagline, category, player range, duration, emoji icon, and banner gradient.
  2. *Role Designer*: Create personas with colors, public descriptions, secret agendas, starting tokens, and objectives.
  3. *Phase Sequencer*: Arrange timed steps, facilitator notes, attendee screen instructions, and interaction types (Text, Voting, Trading, Dilemma).
  4. *Debrief & Takeaways*: Formulate reflection questions, key organizational takeaways, and facilitator coaching tips.
- **Template Cloning**: Clone any built-in game as a starting point.
- **JSON Export & Import**: Share game packages with other facilitators or back them up locally.

---

## 🎮 Included Workshop Games

1. **Mars Colony: Resource Crisis** (*Negotiation & Silo Busting*)
   - *Roles*: Oxygen Chief, Hydroponics Lead, Power Grid Tech, Chief Medical Officer, Colony Governor.
   - *Theme*: Managing hidden department quotas under a solar radiation storm crisis.
2. **Six Thinking Hats: Strategic Innovation** (*Creativity & Cognitive Diversity*)
   - *Roles*: White (Facts), Red (Emotion), Black (Risk), Yellow (Optimism), Green (Creativity), Blue (Process).
   - *Theme*: Deconstructing tough business dilemmas from structured cognitive perspectives to eliminate groupthink.
3. **The Island Bridge** (*Agile & Feedback Loops*)
   - *Roles*: Visionary Client, Lead Architect, Lead Builder, Safety Auditor.
   - *Theme*: Experiencing the friction of waterfall handoffs vs the adaptability of agile collaboration.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)

### Running Locally
To launch the full-stack application (backend server + static frontend):
```bash
npm start
```
The application will be live at:
👉 **http://localhost:3001**

### Development Mode (with Hot Module Reloading)
```bash
npm run dev
```
- Frontend Dev Server: `http://localhost:5173`
- Backend API Server: `http://localhost:3001`

### Running the Automated Test Suite
```bash
node test-suite.js
```

# Foundation Dashboard

A supervisor floor overview for **Foundation Industries** built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **`@pierre/icons`**, styled after Foundation's production app (`#bfa75e` brass header, warm `#f8f7f3` alabaster canvas, crisp hairline-bordered surfaces).

---

## How to Run (Starting From Scratch)

You can run this project with **Bun** (recommended — fastest) or **Node.js**.

### Option A: Using Bun (Recommended)

#### 1. Install Bun
- **macOS / Linux** (in Terminal):
  ```bash
  curl -fsSL https://bun.sh/install | bash
  ```
- **Windows** (in PowerShell):
  ```powershell
  powershell -c "irm bun.sh/install.ps1 | iex"
  ```
- Close and reopen your terminal, then verify Bun is installed:
  ```bash
  bun --version
  ```

#### 2. Clone the repository and install dependencies
```bash
git clone https://github.com/omavashia2005/foundation-dashboard.git
cd foundation-dashboard
bun install
```

#### 3. Start the dashboard
```bash
bun run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

### Option B: Using Node.js (if you don't want to install Bun)

#### 1. Install Node.js (v22+ recommended)
- Download and install the LTS installer from **[https://nodejs.org](https://nodejs.org)** (includes `npm`), or on macOS with Homebrew:
  ```bash
  brew install node
  ```
- Verify installation:
  ```bash
  node -v
  npm -v
  ```

#### 2. Clone, install, and run
```bash
git clone https://github.com/omavashia2005/foundation-dashboard.git
cd foundation-dashboard
npm install
npx next dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

### Other Useful Commands

| Command | What it does |
| --- | --- |
| `bun run dev` | Start the local development server on `http://localhost:3000` |
| `bun run build` | Create an optimized production build |
| `bun run start` | Serve the production build |
| `bun run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `bun run lint:ui` | Run `lintapple` UI checks against a running `http://localhost:3000` |

---

## Design & Product Notes

### What the supervisor sees first (and what stays tucked away)
1. **Ephemeral Blocker (`Machine A`)** — Only appears when a machine is stopped. Shows `[Machine A]` and a **`?`** toggle. Clicking **`?`** smoothly expands the reason (`Needs a cutting tool from the tool cabinet before the next part can run.`) and affected job tags (`Mounting brackets`, `Motor covers`), and after a deliberate `1s` reading beat reveals the Foundation brass **`Send Jordan →`** dispatch button underneath.
2. **One-Click Dispatch** — Clicking **`Send Jordan →`** smoothly collapses the blocker out of the supervisor's way, transitions `Machine A` to its in-transit state with an inline **`Undo`** (and top-bar **`Reset`**), and updates Jordan in **Team**.
3. **Machines (always visible) + Up Next (collapsed by default)** — Red highlight when blocked, tabular progress counts (`6/10`, `12/20`), and per-machine expansion revealing who is working on what (`Sam is working on Mounting brackets` · `Up next: Motor covers`). **Up Next** toggles open at the bottom of the card for full queue context (`8 pcs · Tomorrow, 12:00`).
4. **Team (collapsed by default)** — Available workers (**Jordan**) are separated and highlighted first above unavailable operators (**Sam**, **Alex**).

### Tools Used
- **Framework:** Next.js 16 (App Router + Turbopack), React 19, TypeScript, Tailwind CSS v4, Bun
- **Icons & Quality:** `@pierre/icons`, `lintapple`, `react-doctor`, `emilkowalski/skills`
- **Data:** Loaded directly from `sample-data.json` with local React state (no backend required)

---

<details>
<summary>Original Assignment Brief</summary>

# Foundation Dashboard

Build a Foundation-themed dashboard that gives a supervisor a clear picture of what is happening across the facility floor: what is running, what is waiting, how work is progressing, and where help is needed.

We want to see your taste, how quickly you can build useful software, and how you think about developing the product further.

**Recommended time: about one hour.** Use whatever framework, UI libraries, and AI tools help you work best. Prioritize a clear, finished overview over adding features.

## The user

The supervisor moves between machines and helps operators keep work moving. They may only have a few moments to look at the screen. They want to know:

- What is each machine doing, and which job is it working on?
- How far along is the work, and what is coming next?
- Who is working where, and who is available to help?
- What is blocked, why, and which work does it affect?

Decide what they should see first and what can wait until they ask for more detail.

## Your task

Build a working dashboard that connects machines, jobs, people, and issues into an understandable view. Make normal activity easy to distinguish from something that needs attention. Show enough context to explain an issue, rather than just displaying an alert count.

Include one small interaction that supports understanding or acting on that context. It could reveal why a machine is waiting, show queued work, or assign someone to help. Choose whichever best supports your design. Make it work well enough that we can try it and see the result.

Use `sample-data.json` as the starting situation. Keep its two machines, three jobs, three people, and blocked-machine situation. Motor covers is queued on Machine A after mounting brackets. You may add reasonable details and organize the data however you like. No manufacturing expertise is expected. Due times provide context; calculating completion forecasts is not required.

Mock data and local state are fine. A production backend is outside the scope. Choose the device, layout, and scope you think fit the user, and explain your choices.

## Styling

Use [our website](https://www.foundation-industries.com/) as the visual reference. Adapt its typography, colors, spacing, and overall feel to a readable operational interface, beyond adding a logo.

## What we care about

- **Clarity and context:** Can a supervisor understand the situation without your narration and connect an issue to the machine, job, and person involved?
- **Taste and usability:** Does the interface feel deliberate and easy to use? What deserves emphasis, and what belongs in detail?
- **Execution:** Does the interface run, and does its interaction work? What did you choose to finish in the time available?
- **Product judgment:** Can you explain your assumptions, omissions, and next steps?

## Walkthrough

We will spend about 10 minutes using the interface with you, separate from the suggested build hour.

Start by letting us read the dashboard before explaining it. Then show the interaction. We will discuss:

- What should the supervisor notice first?
- What did you keep on the overview, and what did you move into detail?
- What would you want to learn from a supervisor before taking this further?
- How would the experience change with more machines, jobs, and people?
- If you had another day, what would you improve first?

You only need to discuss expansion, not build it.

## Share your work

Send the source and instructions to run it. Include your time spent, the tools you used, and anything unfinished. Be ready to share your screen and let us try the interaction.

</details>

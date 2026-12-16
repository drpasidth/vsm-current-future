# VSM Builder — Current vs Future State

A browser app for building Value Stream Maps (VSM). For each project you describe the
**current state** and a **future state** of a production line, then compare them:
lead time, PCE, takt, capacity, WIP, operators, a lead time ladder, and a summary of
the future state's benefits.

## Features

- Project list: create (with sample data or empty), duplicate, rename, delete, import/export JSON
- Step editor for each state: cycle time, changeover, uptime, yield, batch size, operators, WIP
- Calculated results: takt, capacity, utilization, bottleneck, lead time, PCE
- Comparison tab: metric table, step-by-step table, benefit summary, VSM diagrams
- Lead time ladders on one shared time scale, with an optional time grid
- Terminology tab explaining the terms used in the app
- Export CSV, export JSON, print
- Data is saved in the browser (localStorage)

## Requirements

- **Node.js LTS** (version 18 or newer): https://nodejs.org
- A modern browser (Chrome, Edge or Firefox)

## Install

### Windows (release zip)

If you have `vsm-react-win-x64.zip`, unzip it and double-click `install.bat`.
It checks for Node.js, installs the packages (`npm ci`, or `npm install` if there is no lock file), and builds the app to confirm the install works.

### Any system (command line)

```bash
cd vsm-react
npm install
npm run build        # optional: checks that the build works
```

## Launch

### Windows

From the release zip, double-click `run.bat`. To use a specific port, run `run.bat 4000` from a terminal.

### Any system

```bash
npm run dev
```

The terminal shows an address, usually **http://localhost:5173**. Open it in your browser.
Press `Ctrl+C` in the terminal to stop the app.

To run the built version instead of the dev server:

```bash
npm run build
npm run preview
```

## Basic use

1. Create a new project from the project list, using a sample or starting empty.
2. Fill in the **Current state** tab: global settings (demand, shift time, shifts) and the process steps.
3. Fill in the **Future state** tab with the improved values.
4. Open the **Comparison** tab to see the results side by side.
5. Press **Ctrl+S** or **Save** to keep your changes.

## Project structure

```
vsm-react/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx          project list and routing
    ├── calc.js          calculations (takt, capacity, lead time, PCE, ...)
    ├── storage.js       localStorage, import/export helpers
    ├── styles.css
    └── components/      editor, step table, comparison, timeline, diagram, terminology
```

## Troubleshooting

- **`node` is not recognised:** install Node.js LTS, then close and reopen the terminal.
- **Port already in use:** run `npm run dev -- --port 5174`.
- **Saved projects missing on another PC:** browser storage is per computer and per browser. Use **Export JSON** on the old PC and import it on the new one.

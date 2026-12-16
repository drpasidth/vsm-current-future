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

## Quick start from the zip (Windows)

1. Download `release/vsm-react-win-x64.zip` from this repository.
2. Right-click the zip → **Extract All…** → choose `C:\` (the folder becomes `C:\vsm-react`).
   Make sure the folder contains `install.bat`, `run.bat`, `package.json` and `src\`.
3. Double-click **`install.bat`** and wait for `Installation complete.` (needs Node.js LTS and internet access, once only).
4. Double-click **`run.bat`**, then open **http://localhost:5173** in your browser.
5. To stop the app, close the `run.bat` window.

Details for each step are below.

## Install

### Windows (release zip: `vsm-react-win-x64.zip`)

The zip contains the app source plus two launchers, `install.bat` and `run.bat`. It does not include `node_modules`, so you run the installer once on each PC.

1. Install **Node.js LTS** from https://nodejs.org if it is not already installed.
2. Unzip `vsm-react-win-x64.zip` into a folder with a short path and no spaces, for example `C:\vsm-react`. Do not run it from inside the zip viewer.
3. Open the folder and double-click **`install.bat`**. A console window shows:
   - `[OK] Node.js ... found`
   - `[1/2]` installing packages (`npm ci`, or `npm install` if there is no lock file)
   - `[2/2]` building the app
   - `Installation complete.`

   Press any key to close the window. If it shows `[ERROR]`, read the message above it. The usual cause is that Node.js is missing or the PC has no internet access for the package download.
4. Start the app with **`run.bat`** (see Launch below).

You only need to run `install.bat` again if you move the folder or replace the app files.

### Any system (command line)

```bash
cd vsm-react
npm install
npm run build        # optional: checks that the build works
```

## Launch

### Windows

From the release zip, double-click **`run.bat`** in the app folder. A console window stays open while the app runs, and the address to open is shown in it (usually `http://localhost:5173`). Keep that window open while you work, and close it or press `Ctrl+C` to stop the app.

To use a different port, open a terminal in the folder and run `run.bat 4000`. If `run.bat` says `node_modules not found`, run `install.bat` first.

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

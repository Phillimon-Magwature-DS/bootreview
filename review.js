"use strict";
const fs = require("node:fs");
const analyze = require("./analyze");
const inspectBudget = require("./budget");

function review(args) {
  let limit = null, json = false, path, logPath;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--json") json = true;
    else if (args[i] === "--log") {
      logPath = args[++i];
      if (!logPath || logPath.startsWith("--")) throw Error("Supply a plain-text capture after --log.");
    } else if (args[i] === "--budget") {
      const raw = args[++i] || "";
      if (!/^\d+(\.\d)?$/.test(raw) || !Number.isSafeInteger(Math.round(Number(raw)*10))) throw Error("Budget must be nonnegative seconds, to one decimal place.");
      limit = Number(raw);
    } else if (!path && !args[i].startsWith("-")) path = args[i];
    else throw Error("Unexpected argument: " + args[i]);
  }
  if (!path) throw Error("Usage: node review.js BUILD_FILE [--budget SECONDS] [--json] [--log FILE]");
  const a = analyze(fs.readFileSync(path, "utf8")), b = inspectBudget(a, limit);
  const observations = logPath ? inspectBudget.correlate(b.checkpoints, fs.readFileSync(logPath,"utf8")) : null;
  const status = b.notes.length ? 2 : Number(Boolean(a.findings.length || b.overBudget));
  if (json) console.log(JSON.stringify({version:1, file:path, commands:a.commands, findings:a.findings, ...b, observations, status}, null, 2));
  else {
    console.log("BootReview   |   " + path);
    for (const w of b.waits) console.log("  L" + w.line + "  " + w.operation + " " + w.path + "   " + w.seconds.toFixed(1) + "s" + (w.implicit ? " (default)" : ""));
    console.log("Configured wait allowance: " + b.knownSeconds.toFixed(1) + "s" + (limit === null ? "" : " / budget " + limit + "s"));
    if (b.overBudget) console.log("Budget exceeded by " + (b.knownSeconds-limit).toFixed(1) + "s");
    for (const c of b.checkpoints) console.log("  Checkpoint L" + c.line + "  " + c.label + "  | preceding waits " + c.knownSeconds + "s");
    if (observations) for (const o of observations) console.log("  " + o.label + "  | " +
      (o.captureLine === null ? "no ordered match in capture" : "capture line " + o.captureLine));
    for (const f of a.findings) console.log("Line " + f.line + " delays line " + f.next + "\n" + f.message + "\n" + f.fix);
    if (!a.findings.length && !b.notes.length) console.log("No foreground-shell delays flagged.");
    for (const n of b.notes) console.log("Scope: " + n);
  }
  return status;
}
try { process.exitCode = review(process.argv.slice(2)); }
catch (error) { console.error(error.message); process.exitCode = 2; }

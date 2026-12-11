"use strict";

// Use integer tenths so decimal timeouts compare exactly.
function inspectBudget(analysis, limitSeconds = null) {
  const waits = [], checkpoints = [], notes = [...analysis.notes];
  let tenths = 0;
  for (const command of analysis.commands) {
    const {executable, args, line, external, background} = command;
    if (external || background) continue;
    if (executable === "display_msg") {
      checkpoints.push({line, label:args.join(" "), knownSeconds:tenths / 10});
      continue;
    }
    if (!["waitfor", "reopen"].includes(executable)) continue;
    const [path, value = "5.0"] = args;
    if (args.length > 2 || (!path && executable === "waitfor") ||
        !/^\d+(\.\d)?$/.test(value) || !Number.isSafeInteger(Math.round(Number(value)*10)) ||
        /[\x22'\\$]/.test(path || "")) {
      notes.push("Line " + line + " has an unsupported wait expression.");
      continue;
    }
    const amount = Math.round(Number(value)*10);
    if (!Number.isSafeInteger(tenths + amount)) {
      notes.push("Line " + line + " exceeds supported numeric range.");
      continue;
    }
    tenths += amount;
    waits.push({line, operation:executable, path:path || "/dev/console",
      seconds:amount / 10, implicit:args.length < 2, cumulativeSeconds:tenths / 10});
  }
  const knownSeconds = tenths / 10;
  return {waits, checkpoints, notes, knownSeconds, limitSeconds,
    overBudget:limitSeconds !== null && knownSeconds > limitSeconds};
}
if (typeof module !== "undefined") module.exports = inspectBudget;

// Greedy ordered matching permits unrelated serial lines and repeated checkpoints.
// A missing earlier checkpoint must not hide a later observed one.
function correlate(checkpoints, capture) {
  const positions = new Map();
  capture.split(/\r?\n/).forEach((s, i) => {
    const key = s.trim();
    if (!positions.has(key)) positions.set(key, []);
    positions.get(key).push(i+1);
  });
  let last = 0;
  return checkpoints.map(c => {
    const lines = positions.get(c.label) || [];
    let lo = 0, hi = lines.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (lines[mid] <= last) lo = mid + 1;
      else hi = mid;
    }
    const captureLine = lines[lo] ?? null;
    if (captureLine !== null) last = captureLine;
    return {...c, captureLine};
  });
}
if (typeof module !== "undefined") module.exports.correlate = correlate;

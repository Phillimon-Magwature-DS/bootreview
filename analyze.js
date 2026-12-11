"use strict";

// Inspect literal inline QNX mkifs scripts in their concatenation order.
function analyze(source) {
  const commands = [], notes = [], findings = [];
  let external = false;
  let inScript = false, blocks = 0, inOther = false;
  for (const [i, raw] of source.split(/\r?\n/).entries()) {
    const line = i + 1, s = raw.trim();
    if (!s || s.startsWith("#")) continue;
    if (!inScript) {
      if (inOther) {
        if (s === "}") inOther = false;
        continue;
      }
      if (/^\[[^\]]*\+script\b[^\]]*\].*=\s*\{\s*$/.test(s)) {
        inScript = true; external = false; blocks++;
      } else if (/=\s*\{$/.test(s)) inOther = true;
      else if (/\+script\b|^\[.*\binclude\b/.test(s)) notes.push("Line " + line + " references syntax outside inline analysis.");
      continue;
    }
    if (s === "}") { inScript = false; continue; }
    const body = s.replace(/^(?:\[[^\]]*\]\s*)+/, "");
    const modifiers = s.slice(0, s.length - body.length);
    let effectiveExternal = external;
    for (const flag of modifiers.match(/[+-]external\b/g) || []) effectiveExternal = flag === "+external";
    if (!body) { external = effectiveExternal; continue; }
    if (/[\\'"#]/.test(body)) notes.push("Line " + line + " contains quoting, escapes or comments; inspect manually.");
    const words = body.split(/\s+/);
    while (words.length && /^[A-Za-z_]\w*=/.test(words[0])) words.shift();
    if (!words.length) continue;
    const name = words[0].split("/").pop();
    commands.push({external:effectiveExternal, executable:words[0], line, text:s, name, background:words.at(-1) === "&", args:words.slice(1)});
  }
  if (inScript) notes.push("Unclosed inline script. Check its closing brace.");
  if (!blocks) notes.push("No supported inline [+script] block found.");
  for (const [i,c] of commands.entries()) {
    const next = commands[i+1];
    if (next && ["sh","ksh","esh"].includes(c.name) && !c.background &&
        c.args.every(a => ["-i","-l"].includes(a))) {
      findings.push({line:c.line, next:next.line, message:"The foreground shell can hold startup here until it exits.", fix:"If this console should stay interactive, launch its shell with a trailing &."});
    }
  }
  return {blocks, commands, findings, notes};
}
if (typeof module !== "undefined") module.exports = analyze;

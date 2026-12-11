"use strict";
const field = id => document.getElementById(id);
let capture = null;
field("src").value = `[+script] station = {
    reopen /dev/console
    waitfor /dev/io-ready 2.5
    display_msg ACQUISITION_READY
    [+session] esh
    waitfor /dev/optional-panel 8
    display_msg PANEL_CHECK_COMPLETE
}`;
function render() {
  const input = field("limit");
  if (!input.reportValidity()) return;
  const a = analyze(field("src").value);
  const b = inspectBudget(a, input.value === "" ? null : Number(input.value));
  const observations = capture === null ? null : correlate(b.checkpoints, capture);
  field("metric").textContent = b.knownSeconds.toFixed(1) + " seconds";
  const messages = [...b.notes, ...a.findings.map(f => "L"+f.line+" can delay L"+f.next+". "+f.fix)];
  if (b.overBudget) messages.push("Over budget by "+(b.knownSeconds-b.limitSeconds).toFixed(1)+" seconds.");
  field("status").textContent = messages.join(" ") || "No issues found in the supported checks.";
  field("waits").textContent = b.waits.map(w => "L"+w.line+"   "+w.path+"   "+w.seconds+"s"+(w.implicit?" (default)":"")).join("\n") || "No supported waits.";
  field("points").textContent = (observations || b.checkpoints).map(c => c.label+"   "+c.knownSeconds+"s"+
    (observations ? (c.captureLine === null ? " • no ordered match" : " • capture L"+c.captureLine) : "")).join("\n") || "No display_msg checkpoints.";
  field("order").textContent = a.commands.map(c => c.line+"   "+c.text).join("\n");
  return {...a,...b,observations};
}
field("file").onchange = async e => {const f=e.target.files[0];if(f){field("src").value=await f.text();render()}};
field("log").onchange = async e => {const f=e.target.files[0];capture=f?await f.text():null;field("logName").textContent=f?.name || "";render()};
field("run").onclick = render;
field("save").onclick = () => {
  const result=render();if (!result) return;
  const url=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:"application/json"}));
  const link=document.createElement("a");link.href=url;link.download="bootreview-report.json";link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
render();

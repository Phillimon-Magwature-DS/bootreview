const test=require("node:test"), assert=require("node:assert/strict"), analyze=require("./analyze");
const block=s=>"[+script] .script = {\n"+s+"\n}";
test("flags delayed next command across script blocks",()=>{
 const r=analyze(block("[+session] TERM=qansi /bin/esh")+"\n"+block("display_msg Ready"));
 assert.deepEqual([r.findings[0].line,r.findings[0].next],[2,5]);
});
for(const s of ["esh &","sh -c 'echo hello'","sh /etc/start","display_msg esh"])
 test("accepts "+s,()=>assert.equal(analyze(block(s+"\nworker &")).findings.length,0));
test("trailing shell has no later startup command",()=>assert.equal(analyze(block("esh")).findings.length,0));
test("ignores literal payloads in other blocks",()=>assert.equal(analyze("file = {\nesh\n}\n"+block("worker")).commands.length,1));
test("labels external and incomplete inputs",()=>{
 assert.ok(analyze("[+script] startup=external").notes.length);
 assert.ok(analyze(block("esh").slice(0,-1)).notes.length);
});
const inspect=require("./budget");
const report=(s,limit=null)=>inspect(analyze(block(s)),limit);
test("adds implicit reopen and explicit waits",()=>assert.equal(report("reopen\nwaitfor /dev/test 2.5").knownSeconds,7.5));
test("budget equality passes",()=>assert.equal(report("waitfor /p 0.1\nwaitfor /q 0.2",0.3).overBudget,false));
test("budget excess fails",()=>assert.equal(report("reopen",4.9).overBudget,true));
test("external modifiers respect persistent and local scope",()=>assert.equal(report("[+external]\nwaitfor /p 3\n[-external] reopen /d 2\nwaitfor /q 7").knownSeconds,2));
test("qualified external utility excluded",()=>assert.equal(report("/bin/waitfor /p 2").knownSeconds,0));
test("invalid timeout reports partial analysis",()=>assert.ok(report("waitfor /p nope").notes.length));
test("checkpoint uses only preceding waits",()=>assert.equal(report("reopen\ndisplay_msg Ready\nwaitfor /p").checkpoints[0].knownSeconds,5));
test("ordered log matching handles gaps and duplicate markers",()=>{
 const markers=["one","absent","one","two"].map(label=>({label}));
 assert.deepEqual(inspect.correlate(markers,"one\r\nnoise\r\none\r\ntwo").map(c=>c.captureLine),[1,null,3,4]);
});
test("partial and reversed lines do not count as ordered matches",()=>{
 const markers=["one","two"].map(label=>({label}));
 assert.deepEqual(inspect.correlate(markers,"two\none-ish\none").map(c=>c.captureLine),[3,null]);
});
const {spawnSync}=require("node:child_process");
const run=(...args)=>spawnSync(process.execPath,["review.js",...args],{cwd:__dirname,encoding:"utf8"});
test("CLI emits a failing budget as valid JSON",()=>{
 const r=run("examples/station.build","--budget","10","--json");
 assert.equal(r.status,1);assert.equal(JSON.parse(r.stdout).knownSeconds,15.5);
});
test("CLI matches reviewed example and sample capture",()=>{
 const r=run("examples/station-reviewed.build","--budget","10","--json","--log","examples/illustrative-serial.txt");
 assert.equal(r.status,0);assert.deepEqual(JSON.parse(r.stdout).observations.map(c=>c.captureLine),[2,3]);
});
test("CLI rejects invalid policy and missing files",()=>{
 assert.equal(run("examples/station.build","--budget","-1").status,2);
 assert.equal(run("absent.build").status,2);
});

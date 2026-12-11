# BootReview

A development-host tool for reviewing QNX SDP 8.0 image startup scripts. Which command can hold up a later service? How much waiting has the configuration allowed before a checkpoint? Did a checkpoint appear in a serial capture? BootReview answers these three questions from line-level evidence.

## Run on Windows, Linux or macOS
No build or npm install is required. Extract the full repository. Open index.html in a modern browser, edit the supplied buildfile and click **Analyze startup**, or use Node.js 18+ from the project folder. The command-line release was tested on Linux. The earlier shell-check prototype was also tested on Windows. CI is configured for Windows and Linux.

    node --test test.js
    node review.js examples/station.build --budget 10
    node review.js examples/station-reviewed.build --budget 10 --log examples/illustrative-serial.txt
    node review.js examples/station-reviewed.build --json

On Windows PowerShell, if Node is installed but absent from PATH, replace node with & "$env:ProgramFiles/nodejs/node.exe". No network or file upload is involved in analysis.

## Interpreting the results
The station example contains three waits with a combined allowance of 15.5 s and one interactive foreground shell. The reviewed variant starts the shell in the background and changes the optional-panel timeout from 8 s to 2 s, lowering the configured allowance to 9.5 s. The 10 s budget and device paths are illustrative engineering choices. Shortening a real device deadline needs testing with slow hardware. Actual elapsed time depends on device readiness and other work. A shell can prevent a later wait from being reached altogether.

Open a buildfile and optionally a serial text file in the browser, set a budget and analyze. Export JSON for review. The CLI prints a line for each wait, checkpoint and shell finding. --json emits a machine-readable report. Exit 0 means the inspected checks pass, 1 means a shell finding or budget violation, and 2 means unsupported input was reported or an error occurred. Log matches are observational and do not change the exit code.

## QNX version, target and evidence
BootReview runs on the developer workstation. It targets mkifs input for **QNX SDP 8.0**. The published reference buildfile is for x86_64 UEFI. An existing board or QEMU BSP buildfile can be inspected on the host. The supplied station files are illustrative inline startup fragments. The host tool requires neither a guest boot nor the cross-compiler. No SDK, proprietary binaries, QEMU image, console recording from hardware or runtime latency measurement is included.

* analyze.js reconstructs literal inline [+script] blocks and identifies a foreground shell followed by another startup command.
* budget.js implements the internal waitfor and reopen timeout defaults, distinguishes explicit external utility invocation and tracks display_msg checkpoints. correlate() aligns exact, trimmed serial lines in order, consumes duplicates once and permits missing markers.
* review.js provides a budget gate and structured output. index.html provides the offline editor.
* [Evidence](docs/EVIDENCE.md) records a check against a published QNX sample and instructions to reproduce it. [Codelab](docs/CODELAB.md) walks through the before/after example.

## Input coverage
Use literal inline script blocks, one command per line and a standalone closing brace. The checker is a conservative review aid for this subset. External scripts, included files, variables, conditionals, complex quoting and continuations require manual inspection. It does not implement the complete mkifs grammar or simulate process execution. Only explicit internal foreground waits with supported literal arguments contribute to the sum. Quotes or escapes trigger a scope note. Exact log matching assumes a single boot with plain checkpoint messages; strip timestamp prefixes first. A missing message can also reflect an incomplete capture. A clean report covers only the implemented checks.

## License
Apache License 2.0. See LICENSE.

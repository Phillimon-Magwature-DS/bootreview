# Review a startup change before rebuilding a QNX image
**Time:** 8 minutes. **Tools:** Node.js 18+ and a text editor. **Outcome:** explain a boot ordering risk, enforce a wait allowance, and reconcile milestones with a capture.

1. From the repository root, run `node review.js examples/station.build --budget 10`. Find the shell and the first later command by line number. Why might the final milestone never appear even though the first one does?
2. Add the three timeouts by hand. The console contributes 5 seconds by default. The device waits contribute 2.5 and 8. The combined allowance is 15.5 seconds. No clock was sampled.
3. Copy station.build to trial.build. Add a trailing space and & to the shell. Run `node review.js trial.build --budget 10`. The ordering warning should clear while the budget still fails.
4. In this simulation the panel is optional. Change its timeout to 2 seconds. Run the same command. Expect 9.5 seconds of configured waits and exit code 0. In PowerShell inspect $LASTEXITCODE immediately after running the command.
5. Run `node review.js trial.build --log examples/illustrative-serial.txt`. Find the capture line for each checkpoint. Delete the last line from a copy of the capture and rerun with that copy. The final checkpoint will have no ordered match. What other explanations are possible besides a stalled boot?
6. Run `node review.js trial.build --budget 10 --json` to inspect the evidence your build pipeline can archive. Compare against evidence/reviewed.json. Try a budget of 9.4 seconds and predict the exit code before running it.

For a vendor-supplied x86_64 example, follow [Reference validation](EVIDENCE.md).

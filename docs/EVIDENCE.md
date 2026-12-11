# Reference validation
On 9 December 2026, the command-line tool inspected the buildfile code block from the QNX SDP 8.0 Building Embedded Systems manual, **Disk filesystem**. This was a source-level test. The tool found two supported waits, a combined configured allowance of 15.0 seconds and no foreground shell delaying another parsed command. The sample's console operation uses the five-second default. Its filesystem wait explicitly allows ten. The vendor sample is referenced by link and omitted from this distribution.

## Repeat locally
1. Open the [vendor example](https://www.qnx.com/developers/docs/8.0/com.qnx.doc.neutrino.building/topic/config/disk_filesystem_example.html).
2. Copy only the complete first buildfile code block to disk.build. Save it as plain text.
3. Run `node review.js disk.build`. Expect two wait rows, one for the console and one for /bin. Blank lines affect line numbers. Compare with evidence/vendor-sample.txt.
4. Verify the defaults, internal commands and external modifier against the [mkifs reference](https://www.qnx.com/developers/docs/8.0/com.qnx.doc.neutrino.utilities/topic/m/mkifs.html).
5. To validate your own target, use its actual inline buildfile and capture one complete serial boot. Supply a plain-text copy of that capture with --log. Record the BSP, QNX release, hardware or QEMU machine and capture provenance with your results. A marker match establishes that text appeared in order. It does not measure latency or establish its causal source.

The station examples and illustrative-serial.txt were authored for this demo. The capture is synthetic. evidence/reviewed.json is real output against those fixtures. evidence/tests.txt is the actual automated test run.

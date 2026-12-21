// Epochalypse experiment B: JavaScript's bitwise ops work on signed 32-bit ints.
// Run: paste into a browser console, or `node int32.js` (Node not available on the
// machine used for the recorded run, so it was run in Chromium's V8 instead).
const lines = [];
const log = (s) => { lines.push(s); if (typeof console !== "undefined") console.log(s); };
const before = 2147483647;
const after = (2147483647 + 1) | 0;
log("expression: (2147483647 + 1) | 0");
log("result: " + after);
log("before as date: " + new Date(before * 1000).toISOString());
log("after as date:  " + new Date(after * 1000).toISOString());
log("plain Number (no |0): " + (2147483647 + 1));
lines.join("\n");

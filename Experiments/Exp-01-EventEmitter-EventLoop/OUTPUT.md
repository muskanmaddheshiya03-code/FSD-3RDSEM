# Experiment 1 — Sample Output

Run command:
```bash
node index.js
```

```text
=== Part 1: Custom EventEmitter (greet / exit) ===
Hello, Muskan! Welcome to Node.js Event-Driven Programming.
Exiting application gracefully with status code: 0

=== Part 2: Simulated DOM-like Event Handling ===
[DOM] Dispatching "mouseover" on <button id="submit-btn">
[Listener] Mouse hovered over <button id="submit-btn">
[DOM] Dispatching "click" on <button id="submit-btn">
[Listener 1] Button #submit-btn clicked at (120, 45)
[Listener 2] Submitting form data...

=== Part 3: Event Loop Visualization ===
1. [Sync] Script start
2. [Sync] Script end
3. [Microtask - Highest Priority] process.nextTick
4. [Microtask] Promise.then
6. [Check Phase] setImmediate
5. [Timer Phase] setTimeout (0ms)
```

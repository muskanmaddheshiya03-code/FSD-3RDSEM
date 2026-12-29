# Experiment 1: EventEmitter & Event Loop Visualization

## Aim
1. Create a custom `EventEmitter` that triggers `"greet"` or `"exit"`.
2. Simulate DOM-like event handling in Node.js using the `events` module.
3. Visualize the Node.js event loop using `setTimeout`, `setImmediate`, and `process.nextTick`.

## How to Run
```bash
node index.js
```

## Expected Output Order for Event Loop
1. Synchronous code (`start`, `end`)
2. `process.nextTick()` (microtask queue - highest priority)
3. `Promise.then()` (microtask queue)
4. `setTimeout(..., 0)` (timers phase)
5. `setImmediate()` (check phase)

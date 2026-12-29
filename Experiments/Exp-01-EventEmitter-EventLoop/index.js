// Experiment 1: EventEmitter, DOM-like Event Handling & Event Loop Visualization

const EventEmitter = require('events');

// ======================================================
// Part 1: Custom EventEmitter triggering "greet" or "exit"
// ======================================================
console.log('=== Part 1: Custom EventEmitter (greet / exit) ===');

class CustomEmitter extends EventEmitter {}
const appEmitter = new CustomEmitter();

appEmitter.on('greet', (name) => {
  console.log(`Hello, ${name}! Welcome to Node.js Event-Driven Programming.`);
});

appEmitter.on('exit', (code) => {
  console.log(`Exiting application gracefully with status code: ${code}`);
});

appEmitter.emit('greet', 'Muskan');
appEmitter.emit('exit', 0);

// ======================================================
// Part 2: Simulate DOM-like event handling in Node.js
// ======================================================
console.log('\n=== Part 2: Simulated DOM-like Event Handling ===');

class DOMElement extends EventEmitter {
  constructor(tag, id) {
    super();
    this.tag = tag;
    this.id = id;
  }

  addEventListener(eventName, handler) {
    this.on(eventName, handler);
  }

  dispatchEvent(eventName, detail = {}) {
    console.log(`[DOM] Dispatching "${eventName}" on <${this.tag} id="${this.id}">`);
    this.emit(eventName, { target: this, type: eventName, detail });
  }
}

const submitBtn = new DOMElement('button', 'submit-btn');

submitBtn.addEventListener('click', (event) => {
  console.log(`[Listener 1] Button #${event.target.id} clicked at (${event.detail.x}, ${event.detail.y})`);
});

submitBtn.addEventListener('click', () => {
  console.log('[Listener 2] Submitting form data...');
});

submitBtn.addEventListener('mouseover', (event) => {
  console.log(`[Listener] Mouse hovered over <${event.target.tag} id="${event.target.id}">`);
});

submitBtn.dispatchEvent('mouseover');
submitBtn.dispatchEvent('click', { x: 120, y: 45 });

// ======================================================
// Part 3: Visualize Event Loop Order
// (Synchronous vs process.nextTick vs Promise vs setTimeout vs setImmediate)
// ======================================================
console.log('\n=== Part 3: Event Loop Visualization ===');

console.log('1. [Sync] Script start');

setTimeout(() => {
  console.log('5. [Timer Phase] setTimeout (0ms)');
}, 0);

setImmediate(() => {
  console.log('6. [Check Phase] setImmediate');
});

Promise.resolve().then(() => {
  console.log('4. [Microtask] Promise.then');
});

process.nextTick(() => {
  console.log('3. [Microtask - Highest Priority] process.nextTick');
});

console.log('2. [Sync] Script end');

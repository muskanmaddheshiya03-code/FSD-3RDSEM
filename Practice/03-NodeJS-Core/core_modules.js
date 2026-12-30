// Practice 03: Node.js Core Modules (os, path, url, crypto)

const os = require('os');
const path = require('path');
const crypto = require('crypto');

console.log('Platform:', os.platform(), os.arch());
console.log('CPUs:', os.cpus().length);
console.log('Free Memory (MB):', Math.round(os.freemem() / 1024 / 1024));

const joined = path.join('Experiments', 'Exp-01-EventEmitter-EventLoop', 'index.js');
console.log('Normalized Path:', joined);
console.log('Basename:', path.basename(joined), '| Ext:', path.extname(joined));

const parsed = new URL('http://localhost:5050/api/students?course=CSE&sortBy=cgpa_desc');
console.log('Pathname:', parsed.pathname, '| Params:', Object.fromEntries(parsed.searchParams));

const token = crypto.randomBytes(8).toString('hex');
console.log('Random Token:', token);

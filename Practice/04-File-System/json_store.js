// Practice 04: File System Directory & JSON Persistence Demo

const fs = require('fs');
const path = require('path');

const tempDir = path.join(__dirname, 'temp_data');
const jsonFile = path.join(tempDir, 'records.json');

async function main() {
  await fs.promises.mkdir(tempDir, { recursive: true });

  const records = [
    { id: 1, task: 'Revise Event Loop', done: true },
    { id: 2, task: 'Practice Mongoose Queries', done: false },
  ];

  await fs.promises.writeFile(jsonFile, JSON.stringify(records, null, 2), 'utf-8');
  const loaded = JSON.parse(await fs.promises.readFile(jsonFile, 'utf-8'));
  console.log('Loaded JSON records:', loaded);

  // Clean up temporary directory
  await fs.promises.rm(tempDir, { recursive: true, force: true });
  console.log('Cleaned up temp_data directory.');
}

main().catch((err) => console.error(err));

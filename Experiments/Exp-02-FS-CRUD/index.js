// Experiment 2: CRUD Operations on Files using Node.js `fs` Module

const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'sample.txt');
const renamedPath = path.join(__dirname, 'updated_sample.txt');

async function runFileCRUD() {
  console.log('=== File System (fs) CRUD Operations ===\n');

  // 1. CREATE (Write file)
  await fs.promises.writeFile(filePath, 'Hello! This is Experiment 2 - Node.js fs module.\n', 'utf-8');
  console.log('1. [CREATE] File created successfully:', path.basename(filePath));

  // 2. READ (Read file contents)
  let data = await fs.promises.readFile(filePath, 'utf-8');
  console.log('2. [READ] File content:\n   ' + data.trim());

  // 3. UPDATE (Append content to file)
  await fs.promises.appendFile(filePath, 'Updated line: Appending new data using fs.promises.appendFile().\n', 'utf-8');
  data = await fs.promises.readFile(filePath, 'utf-8');
  console.log('3. [UPDATE] Updated file content:\n   ' + data.trim().replace(/\n/g, '\n   '));

  // 4. RENAME
  await fs.promises.rename(filePath, renamedPath);
  console.log('4. [RENAME] File renamed to:', path.basename(renamedPath));

  // 5. DELETE (Remove file)
  await fs.promises.unlink(renamedPath);
  console.log('5. [DELETE] File deleted successfully:', path.basename(renamedPath));

  console.log('\nAll fs CRUD operations completed!');
}

runFileCRUD().catch((err) => {
  console.error('File operation error:', err.message);
});

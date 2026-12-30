const studentRows = document.getElementById('studentRows');
const emptyMsg = document.getElementById('emptyMsg');
const searchInput = document.getElementById('searchInput');
const courseFilter = document.getElementById('courseFilter');
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modalTitle');
const studentForm = document.getElementById('studentForm');
const toast = document.getElementById('toast');
const storageBadge = document.getElementById('storageBadge');

let students = [];

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 2600);
}

async function loadStats() {
  const res = await fetch('/api/stats');
  const { data } = await res.json();
  document.getElementById('statTotal').textContent = data.totalStudents;
  document.getElementById('statCourses').textContent = data.courses;
  document.getElementById('statCgpa').textContent = data.avgCgpa;
  document.getElementById('statAge').textContent = data.avgAge;
  storageBadge.textContent = data.storage;
}

async function loadStudents() {
  const params = new URLSearchParams({
    search: searchInput.value.trim(),
    course: courseFilter.value,
  });
  const res = await fetch(`/api/students?${params}`);
  const json = await res.json();
  students = json.data || [];

  if (!students.length) {
    studentRows.innerHTML = '';
    emptyMsg.classList.remove('hidden');
    return;
  }

  emptyMsg.classList.add('hidden');
  studentRows.innerHTML = students
    .map(
      (s) => `
      <tr>
        <td><code>${escapeHTML(s.rollNo)}</code></td>
        <td><strong>${escapeHTML(s.name)}</strong></td>
        <td>${escapeHTML(s.email)}</td>
        <td>${escapeHTML(s.course)}</td>
        <td>${escapeHTML(s.semester)}</td>
        <td>${escapeHTML(s.age)}</td>
        <td><span class="cgpa-tag">${Number(s.cgpa || 0).toFixed(2)}</span></td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="editStudent('${escapeHTML(s._id)}')">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteStudent('${escapeHTML(s._id)}')">Delete</button>
        </td>
      </tr>`
    )
    .join('');
}

async function refresh() {
  await Promise.all([loadStats(), loadStudents()]);
}

function openAddModal() {
  studentForm.reset();
  document.getElementById('studentId').value = '';
  document.getElementById('semester').value = 3;
  document.getElementById('age').value = 20;
  document.getElementById('cgpa').value = 8.0;
  modalTitle.textContent = 'Enroll New Student';
  modal.classList.remove('hidden');
}

window.editStudent = function (id) {
  const s = students.find((item) => item._id === id);
  if (!s) return;
  document.getElementById('studentId').value = s._id;
  document.getElementById('name').value = s.name;
  document.getElementById('rollNo').value = s.rollNo;
  document.getElementById('email').value = s.email;
  document.getElementById('course').value = s.course;
  document.getElementById('semester').value = s.semester;
  document.getElementById('age').value = s.age;
  document.getElementById('cgpa').value = s.cgpa;
  modalTitle.textContent = 'Update Student Record';
  modal.classList.remove('hidden');
};

window.deleteStudent = async function (id) {
  if (!confirm('Remove this student record?')) return;
  const res = await fetch(`/api/students/${id}`, { method: 'DELETE' });
  const json = await res.json();
  if (res.ok) {
    showToast('Student deleted.');
    refresh();
  } else {
    showToast(json.message || 'Delete failed.');
  }
};

studentForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('studentId').value;
  const payload = {
    name: document.getElementById('name').value,
    rollNo: document.getElementById('rollNo').value,
    email: document.getElementById('email').value,
    course: document.getElementById('course').value,
    semester: Number(document.getElementById('semester').value),
    age: Number(document.getElementById('age').value),
    cgpa: Number(document.getElementById('cgpa').value),
  };

  const res = await fetch(id ? `/api/students/${id}` : '/api/students', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (res.ok) {
    modal.classList.add('hidden');
    showToast(id ? 'Student record updated!' : 'Student enrolled!');
    refresh();
  } else {
    showToast(json.message || 'Save failed.');
  }
});

function exportCSV() {
  if (!students.length) {
    showToast('No student records to export.');
    return;
  }
  const headers = ['Roll No', 'Name', 'Email', 'Course', 'Semester', 'Age', 'CGPA'];
  const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = students.map((s) =>
    [s.rollNo, s.name, s.email, s.course, s.semester, s.age, s.cgpa].map(csvCell).join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'campustrack-students.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Exported student records to CSV.');
}

document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
document.getElementById('addStudentBtn').addEventListener('click', openAddModal);
document.getElementById('closeModal').addEventListener('click', () => modal.classList.add('hidden'));
document.getElementById('cancelBtn').addEventListener('click', () => modal.classList.add('hidden'));
searchInput.addEventListener('input', loadStudents);
courseFilter.addEventListener('change', loadStudents);

refresh();

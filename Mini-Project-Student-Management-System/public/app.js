// CampusTrack — Tabbed Full-Stack Student Management Dashboard

const studentRows = document.getElementById('studentRows');
const emptyMsg = document.getElementById('emptyMsg');
const searchInput = document.getElementById('searchInput');
const courseFilter = document.getElementById('courseFilter');
const sortSelect = document.getElementById('sortSelect');
const storageBadge = document.getElementById('storageBadge');
const toast = document.getElementById('toast');

const studentModal = document.getElementById('modal');
const studentForm = document.getElementById('studentForm');
const courseModal = document.getElementById('courseModal');
const courseForm = document.getElementById('courseForm');
const attendanceDateInput = document.getElementById('attendanceDate');

attendanceDateInput.value = new Date().toISOString().slice(0, 10);

let students = [];
let courses = [];
let attendanceSummary = [];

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
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.add('hidden'), 2600);
}

// ======================================================
// Tab Navigation
// ======================================================
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
    btn.classList.add('active');
    const panel = document.getElementById(btn.dataset.tab);
    panel.classList.remove('hidden');

    if (btn.dataset.tab === 'coursesTab') loadCourses();
    if (btn.dataset.tab === 'attendanceTab') loadAttendanceSummary();
    if (btn.dataset.tab === 'marksTab') initMarksTab();
    if (btn.dataset.tab === 'timetableTab') loadTimetable();
    if (btn.dataset.tab === 'libraryTab') loadLibrary();
    if (btn.dataset.tab === 'feesTab') loadFees();
    if (btn.dataset.tab === 'analyticsTab') loadAnalytics();
    if (btn.dataset.tab === 'notificationsTab') loadNotifications();
    if (btn.dataset.tab === 'activityTab') loadActivityLogs();
  });
});

// ======================================================
// KPI Stats
// ======================================================
async function loadStats() {
  const res = await fetch('/api/stats');
  const { data } = await res.json();
  document.getElementById('statTotal').textContent = data.totalStudents;
  document.getElementById('statCourses').textContent = data.catalogCourses ?? data.courses;
  document.getElementById('statCgpa').textContent = data.avgCgpa;
  document.getElementById('statAlerts').textContent = data.atRiskCount ?? 0;
  storageBadge.textContent = data.storage;
}

// ======================================================
// Students Tab
// ======================================================
let currentPage = 1;
const PAGE_SIZE = 5;

async function loadStudents() {
  const params = new URLSearchParams({
    search: searchInput.value.trim(),
    course: courseFilter.value,
    sortBy: sortSelect.value,
    page: currentPage,
    limit: PAGE_SIZE,
  });
  const res = await fetch(`/api/students?${params}`);
  const json = await res.json();
  students = json.data || [];
  const p = json.pagination;

  const pagEl = document.getElementById('studentPagination');
  if (p && p.totalPages > 1) {
    pagEl.innerHTML = `
      <button class="btn btn-secondary btn-sm" ${!p.hasPrev ? 'disabled' : ''} onclick="changeStudentPage(${p.page - 1})">← Prev</button>
      <span>Page ${p.page} of ${p.totalPages} (${p.totalItems} students)</span>
      <button class="btn btn-secondary btn-sm" ${!p.hasNext ? 'disabled' : ''} onclick="changeStudentPage(${p.page + 1})">Next →</button>
    `;
  } else {
    pagEl.innerHTML = p ? `<span>Showing ${p.totalItems} student(s)</span>` : '';
  }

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
        <td><button class="name-link" onclick="viewProfile('${escapeHTML(s._id)}')">${escapeHTML(s.name)}</button></td>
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
  document.getElementById('modalTitle').textContent = 'Update Student Record';
  studentModal.classList.remove('hidden');
};

window.deleteStudent = async function (id) {
  if (!confirm('Remove this student record?')) return;
  const res = await fetch(`/api/students/${id}`, { method: 'DELETE' });
  const json = await res.json();
  if (res.ok) {
    showToast('Student deleted.');
    refreshAll();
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
    studentModal.classList.add('hidden');
    showToast(id ? 'Student record updated!' : 'Student enrolled!');
    refreshAll();
  } else {
    showToast(json.message || 'Save failed.');
  }
});

// CSV Export
function exportCSV() {
  if (!students.length) {
    showToast('No student records to export.');
    return;
  }
  const headers = ['Roll No', 'Name', 'Email', 'Program', 'Semester', 'Age', 'CGPA'];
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

// ======================================================
// Courses Tab
// ======================================================
async function loadCourses() {
  const res = await fetch('/api/courses');
  const json = await res.json();
  courses = json.data || [];
  document.getElementById('courseRows').innerHTML = courses
    .map(
      (c) => `
      <tr>
        <td><code>${escapeHTML(c.code)}</code></td>
        <td><strong>${escapeHTML(c.name)}</strong></td>
        <td>${escapeHTML(c.department)}</td>
        <td>${escapeHTML(c.credits)}</td>
        <td>${escapeHTML(c.semester)}</td>
        <td>${escapeHTML(c.faculty)}</td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="editCourse('${escapeHTML(c._id)}')">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteCourse('${escapeHTML(c._id)}')">Delete</button>
        </td>
      </tr>`
    )
    .join('');
}

window.editCourse = function (id) {
  const c = courses.find((item) => item._id === id);
  if (!c) return;
  document.getElementById('courseId').value = c._id;
  document.getElementById('courseCode').value = c.code;
  document.getElementById('courseName').value = c.name;
  document.getElementById('courseDept').value = c.department;
  document.getElementById('courseCredits').value = c.credits;
  document.getElementById('courseSem').value = c.semester;
  document.getElementById('courseFaculty').value = c.faculty;
  document.getElementById('courseModalTitle').textContent = 'Edit Course';
  courseModal.classList.remove('hidden');
};

window.deleteCourse = async function (id) {
  if (!confirm('Delete this course from the catalog?')) return;
  const res = await fetch(`/api/courses/${id}`, { method: 'DELETE' });
  if (res.ok) {
    showToast('Course deleted.');
    loadCourses();
    loadStats();
  }
};

courseForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('courseId').value;
  const payload = {
    code: document.getElementById('courseCode').value,
    name: document.getElementById('courseName').value,
    department: document.getElementById('courseDept').value,
    credits: Number(document.getElementById('courseCredits').value),
    semester: Number(document.getElementById('courseSem').value),
    faculty: document.getElementById('courseFaculty').value,
  };
  const res = await fetch(id ? `/api/courses/${id}` : '/api/courses', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (res.ok) {
    courseModal.classList.add('hidden');
    showToast(id ? 'Course updated!' : 'Course added!');
    loadCourses();
    loadStats();
  } else {
    showToast(json.message || 'Course save failed.');
  }
});

// ======================================================
// Attendance Tab
// ======================================================
async function loadAttendanceSummary() {
  const res = await fetch('/api/attendance/summary');
  const json = await res.json();
  attendanceSummary = json.data || [];

  document.getElementById('attendanceRows').innerHTML = attendanceSummary
    .map(
      (a) => `
      <tr>
        <td><code>${escapeHTML(a.rollNo)}</code></td>
        <td><strong>${escapeHTML(a.name)}</strong></td>
        <td>${escapeHTML(a.course)}</td>
        <td>${a.present} / ${a.late} / ${a.absent}</td>
        <td><span class="att-badge ${a.atRisk ? 'att-risk' : 'att-ok'}">${a.percentage}%${a.atRisk ? ' ⚠️' : ''}</span></td>
        <td>
          <select class="att-select" data-student-id="${escapeHTML(a.studentId)}">
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="Absent">Absent</option>
          </select>
        </td>
      </tr>`
    )
    .join('');
}

document.getElementById('saveAttendanceBtn').addEventListener('click', async () => {
  const date = attendanceDateInput.value;
  const records = [...document.querySelectorAll('.att-select')].map((sel) => ({
    studentId: sel.dataset.studentId,
    date,
    status: sel.value,
  }));
  const res = await fetch('/api/attendance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ records }),
  });
  if (res.ok) {
    showToast(`Saved attendance for ${date}`);
    loadAttendanceSummary();
    loadStats();
  } else {
    const json = await res.json();
    showToast(json.message || 'Failed to save attendance');
  }
});

// ======================================================
// Analytics & SGPA Calculator
// ======================================================
function renderBarChart(containerId, entries) {
  const maxVal = Math.max(1, ...entries.map(([, val]) => val));
  document.getElementById(containerId).innerHTML = entries
    .map(
      ([label, val]) => `
      <div class="bar-row">
        <span>${escapeHTML(label)}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((val / maxVal) * 100)}%"></div></div>
        <strong>${val}</strong>
      </div>`
    )
    .join('');
}

async function loadAnalytics() {
  const res = await fetch('/api/analytics');
  const { data } = await res.json();
  renderBarChart('gradeChart', Object.entries(data.gradeDistribution));
  renderBarChart(
    'courseChart',
    data.courseBreakdown.map((item) => [item.course, item.count])
  );
  document.getElementById('topPerformersList').innerHTML = data.topPerformers
    .map(
      (s, i) => `
      <li>
        <span><strong>#${i + 1}</strong> ${escapeHTML(s.name)} <span class="muted">(${escapeHTML(s.course)})</span></span>
        <span class="cgpa-tag">${Number(s.cgpa).toFixed(2)}</span>
      </li>`
    )
    .join('');
}

function addSubjectRow(name = '', credits = 3, gradePoint = 9) {
  const container = document.getElementById('sgpaSubjects');
  const row = document.createElement('div');
  row.className = 'sgpa-row';
  row.innerHTML = `
    <input type="text" placeholder="Subject name" value="${escapeHTML(name)}" />
    <input type="number" class="sgpa-credits" min="1" max="10" placeholder="Credits" value="${credits}" />
    <input type="number" class="sgpa-gp" min="0" max="10" step="0.5" placeholder="GP (0-10)" value="${gradePoint}" />
    <button type="button" class="btn btn-danger btn-sm" onclick="this.parentElement.remove()">✕</button>
  `;
  container.appendChild(row);
}

document.getElementById('addSubjectRowBtn').addEventListener('click', () => addSubjectRow());
document.getElementById('calcSgpaBtn').addEventListener('click', async () => {
  const subjects = [...document.querySelectorAll('.sgpa-row')].map((row) => ({
    credits: Number(row.querySelector('.sgpa-credits').value),
    gradePoint: Number(row.querySelector('.sgpa-gp').value),
  }));
  const res = await fetch('/api/sgpa/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subjects }),
  });
  const { data } = await res.json();
  const out = document.getElementById('sgpaResult');
  out.innerHTML = `Estimated SGPA: <strong>${data.sgpa}</strong> • Total Credits: <strong>${data.totalCredits}</strong> • Grade: <strong>${escapeHTML(data.grade)}</strong>`;
  out.classList.remove('hidden');
});

// ======================================================
// Activity Log Tab
// ======================================================
async function loadActivityLogs() {
  const res = await fetch('/api/activity');
  const json = await res.json();
  const logs = json.data || [];
  document.getElementById('activityList').innerHTML = logs
    .map(
      (log) => `
      <li>
        <span><span class="tag">${escapeHTML(log.action)}</span> ${escapeHTML(log.message)}</span>
        <span class="time">${new Date(log.timestamp).toLocaleTimeString()}</span>
      </li>`
    )
    .join('');
}

// ======================================================
// Student Academic Profile & Print Report Card
// ======================================================
const profileModal = document.getElementById('profileModal');
window.viewProfile = async function (id) {
  const res = await fetch(`/api/students/${id}/profile`);
  const json = await res.json();
  if (!res.ok) {
    showToast(json.message || 'Could not load profile.');
    return;
  }
  const { student, gradeLabel, attendance, recentAttendance } = json.data;
  const historyHTML = recentAttendance.length
    ? recentAttendance
        .map(
          (r) => `<li><span>${escapeHTML(r.date)}</span><strong>${escapeHTML(r.status)}</strong></li>`
        )
        .join('')
    : '<li><span class="muted">No attendance records yet.</span></li>';

  document.getElementById('profileBody').innerHTML = `
    <div class="profile-header">
      <div>
        <h3>${escapeHTML(student.name)}</h3>
        <p class="muted">${escapeHTML(student.rollNo)} • ${escapeHTML(student.email)}</p>
      </div>
      <span class="cgpa-tag">CGPA ${Number(student.cgpa).toFixed(2)}</span>
    </div>
    <div class="profile-meta">
      <div><span>Program</span><strong>${escapeHTML(student.course)}</strong></div>
      <div><span>Semester / Age</span><strong>Sem ${escapeHTML(student.semester)} • ${escapeHTML(student.age)} yrs</strong></div>
      <div><span>Academic Grade</span><strong>${escapeHTML(gradeLabel)}</strong></div>
      <div><span>Attendance</span><strong class="${attendance.atRisk ? 'danger-text' : ''}">${attendance.percentage}% (${attendance.present}P / ${attendance.late}L / ${attendance.absent}A)</strong></div>
    </div>
    <h4 style="margin-bottom:0.5rem;font-size:0.9rem;">Recent Attendance</h4>
    <ul class="profile-history">${historyHTML}</ul>
  `;
  profileModal.classList.remove('hidden');
};

document.getElementById('closeProfileModal').addEventListener('click', () => profileModal.classList.add('hidden'));
document.getElementById('doneProfileBtn').addEventListener('click', () => profileModal.classList.add('hidden'));
document.getElementById('printProfileBtn').addEventListener('click', () => window.print());

// ======================================================
// Bulk CSV Import
// ======================================================
document.getElementById('importCsvInput').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const text = await file.text();
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    showToast('CSV must contain a header row and at least one student row.');
    e.target.value = '';
    return;
  }

  const parsed = lines.slice(1).map((line) => {
    const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    return {
      rollNo: cols[0],
      name: cols[1],
      email: cols[2],
      course: cols[3] || 'B.Tech CSE',
      semester: Number(cols[4]) || 3,
      age: Number(cols[5]) || 20,
      cgpa: Number(cols[6]) || 8.0,
    };
  });

  const res = await fetch('/api/students/bulk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ students: parsed }),
  });
  const json = await res.json();
  e.target.value = '';
  if (res.ok) {
    showToast(`Imported ${json.insertedCount} student(s), skipped ${json.skippedCount}.`);
    refreshAll();
  } else {
    showToast(json.message || 'CSV import failed.');
  }
});

// JSON Backup Export
document.getElementById('backupJsonBtn').addEventListener('click', async () => {
  const res = await fetch('/api/backup');
  if (!res.ok) {
    showToast('Backup download failed.');
    return;
  }
  const snapshot = await res.json();
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `campustrack-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Full JSON backup downloaded!');
});

// Keyboard shortcuts: Escape closes modals, "/" focuses search
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    studentModal.classList.add('hidden');
    courseModal.classList.add('hidden');
    profileModal.classList.add('hidden');
    authModal.classList.add('hidden');
  } else if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
    e.preventDefault();
    searchInput.focus();
  }
});

// ======================================================
// Light / Dark Theme Toggle (persisted in localStorage)
// ======================================================
const themeToggleBtn = document.getElementById('themeToggleBtn');
function applyTheme(mode) {
  const isLight = mode === 'light';
  document.body.classList.toggle('light', isLight);
  themeToggleBtn.textContent = isLight ? '🌙 Dark' : '☀️ Light';
  localStorage.setItem('campustrack-theme', mode);
}
themeToggleBtn.addEventListener('click', () => {
  applyTheme(document.body.classList.contains('light') ? 'dark' : 'light');
});
applyTheme(localStorage.getItem('campustrack-theme') || 'dark');

// ======================================================
// Pagination Helper
// ======================================================
window.changeStudentPage = function (nextPage) {
  currentPage = Math.max(1, nextPage);
  loadStudents();
};

// ======================================================
// Authentication (Sign In / Sign Out with sessionStorage)
// ======================================================
const authBtn = document.getElementById('authBtn');
const authModal = document.getElementById('authModal');

function updateAuthUI() {
  const raw = sessionStorage.getItem('campustrack-user');
  if (raw) {
    const user = JSON.parse(raw);
    authBtn.textContent = `👤 ${user.name.split(' ')[0]} (${user.role}) • Sign Out`;
  } else {
    authBtn.textContent = '🔐 Sign In';
  }
}

authBtn.addEventListener('click', () => {
  if (sessionStorage.getItem('campustrack-token')) {
    fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    sessionStorage.removeItem('campustrack-token');
    sessionStorage.removeItem('campustrack-user');
    updateAuthUI();
    showToast('Signed out successfully.');
  } else {
    authModal.classList.remove('hidden');
  }
});

document.getElementById('closeAuthModal').addEventListener('click', () => authModal.classList.add('hidden'));
document.getElementById('cancelAuthBtn').addEventListener('click', () => authModal.classList.add('hidden'));

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: document.getElementById('loginEmail').value,
      password: document.getElementById('loginPassword').value,
    }),
  });
  const json = await res.json();
  if (res.ok) {
    sessionStorage.setItem('campustrack-token', json.token);
    sessionStorage.setItem('campustrack-user', JSON.stringify(json.user));
    authModal.classList.add('hidden');
    updateAuthUI();
    showToast(`Welcome, ${json.user.name}!`);
  } else {
    showToast(json.message || 'Login failed.');
  }
});
updateAuthUI();

// ======================================================
// Marks & Semester Result Reports Tab
// ======================================================
async function initMarksTab() {
  const res = await fetch('/api/students');
  const json = await res.json();
  const all = json.data || [];
  const options = all
    .map((s) => `<option value="${escapeHTML(s._id)}">${escapeHTML(s.rollNo)} — ${escapeHTML(s.name)}</option>`)
    .join('');
  document.getElementById('reportStudentSelect').innerHTML = options;
  document.getElementById('markStudentId').innerHTML = options;
  if (all.length) loadResultReport(all[0]._id);
}

async function loadResultReport(studentId) {
  const res = await fetch(`/api/marks/report/${studentId}`);
  const json = await res.json();
  if (!res.ok) return;
  const r = json.data;
  const card = document.getElementById('resultReportCard');
  const rows = r.subjects.length
    ? r.subjects
        .map(
          (m) => `
          <tr>
            <td><code>${escapeHTML(m.courseCode)}</code></td>
            <td>${escapeHTML(m.subjectName)}</td>
            <td>${escapeHTML(m.examType)}</td>
            <td>${m.credits}</td>
            <td>${m.marksObtained} / ${m.maxMarks}</td>
            <td><strong>${escapeHTML(m.grade)}</strong> (${m.gradePoint})</td>
          </tr>`
        )
        .join('')
    : '<tr><td colspan="6" class="muted">No marks recorded yet for this student.</td></tr>';

  card.innerHTML = `
    <div class="profile-header">
      <div>
        <h3>${escapeHTML(r.studentName)} — Semester ${r.semester} Result</h3>
        <p class="muted">${escapeHTML(r.rollNo)} • ${escapeHTML(r.course)}</p>
      </div>
      <div style="display:flex;gap:0.5rem;align-items:center;">
        <span class="${r.resultStatus === 'PASS' ? 'pass-badge' : 'fail-badge'}">${r.resultStatus}</span>
        <span class="cgpa-tag">SGPA ${r.sgpa}</span>
      </div>
    </div>
    <p class="muted" style="margin-bottom:0.8rem;">Total: <strong>${r.totalObtained} / ${r.totalMax}</strong> (${r.overallPercentage}%) • Total Credits: <strong>${r.totalCredits}</strong></p>
    <div class="table-wrap" style="margin-bottom:0;">
      <table>
        <thead><tr><th>Code</th><th>Subject</th><th>Exam</th><th>Credits</th><th>Marks</th><th>Grade (GP)</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
  card.classList.remove('hidden');
}

document.getElementById('loadReportBtn').addEventListener('click', () => {
  const id = document.getElementById('reportStudentSelect').value;
  if (id) loadResultReport(id);
});

document.getElementById('markForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    studentId: document.getElementById('markStudentId').value,
    courseCode: document.getElementById('markCourseCode').value,
    subjectName: document.getElementById('markSubjectName').value,
    marksObtained: Number(document.getElementById('markObtained').value),
    maxMarks: 100,
    credits: Number(document.getElementById('markCredits').value),
    examType: document.getElementById('markExamType').value,
  };
  const res = await fetch('/api/marks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (res.ok) {
    showToast(`Saved marks (${json.data.grade})!`);
    e.target.reset();
    document.getElementById('markCredits').value = 4;
    loadResultReport(payload.studentId);
  } else {
    showToast(json.message || 'Could not save marks.');
  }
});

// ======================================================
// Notifications Center
// ======================================================
async function loadNotifications() {
  const res = await fetch('/api/notifications');
  const json = await res.json();
  const list = json.data || [];
  const badge = document.getElementById('notifBadge');
  if (json.unreadCount > 0) {
    badge.textContent = json.unreadCount;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
  const el = document.getElementById('notifList');
  if (!el) return;
  el.innerHTML = list
    .map(
      (n) => `
      <li class="${n.read ? '' : 'unread-item'}">
        <span><span class="tag">${escapeHTML(n.type.toUpperCase())}</span> <strong>${escapeHTML(n.title)}</strong> — ${escapeHTML(n.message)}</span>
        ${n.read ? '<span class="time">Read</span>' : `<button class="btn btn-secondary btn-sm" onclick="markNotifRead('${escapeHTML(n._id)}')">Mark Read</button>`}
      </li>`
    )
    .join('');
}

window.markNotifRead = async function (id) {
  await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
  loadNotifications();
};

document.getElementById('notifForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch('/api/notifications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: document.getElementById('notifTitle').value,
      message: document.getElementById('notifMessage').value,
      type: document.getElementById('notifType').value,
    }),
  });
  if (res.ok) {
    e.target.reset();
    showToast('Notification posted!');
    loadNotifications();
  }
});

// ======================================================
// Timetable Management Tab
// ======================================================
async function loadTimetable() {
  const day = document.getElementById('timetableDayFilter').value;
  const res = await fetch(`/api/timetable?day=${encodeURIComponent(day)}`);
  const json = await res.json();
  document.getElementById('timetableRows').innerHTML = (json.data || [])
    .map(
      (e) => `
      <tr>
        <td><strong>${escapeHTML(e.day)}</strong></td>
        <td>${escapeHTML(e.startTime)}–${escapeHTML(e.endTime)}</td>
        <td><code>${escapeHTML(e.courseCode)}</code></td>
        <td>${escapeHTML(e.subjectName)}</td>
        <td>${escapeHTML(e.faculty)}</td>
        <td>${escapeHTML(e.room)}</td>
        <td><button class="btn btn-danger btn-sm" onclick="deleteTimetable('${escapeHTML(e._id)}')">Remove</button></td>
      </tr>`
    )
    .join('');
}

window.deleteTimetable = async function (id) {
  const res = await fetch(`/api/timetable/${id}`, { method: 'DELETE' });
  if (res.ok) {
    showToast('Schedule entry removed.');
    loadTimetable();
  }
};

document.getElementById('timetableDayFilter').addEventListener('change', loadTimetable);
document.getElementById('timetableForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    day: document.getElementById('ttDay').value,
    startTime: document.getElementById('ttStart').value,
    endTime: document.getElementById('ttEnd').value,
    courseCode: document.getElementById('ttCode').value,
    subjectName: document.getElementById('ttSubject').value,
    faculty: document.getElementById('ttFaculty').value,
    room: document.getElementById('ttRoom').value,
  };
  const res = await fetch('/api/timetable', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (res.ok) {
    e.target.reset();
    document.getElementById('ttStart').value = '09:00';
    document.getElementById('ttEnd').value = '10:00';
    showToast('Class scheduled!');
    loadTimetable();
  } else {
    showToast(json.message || 'Conflict detected!');
  }
});

// ======================================================
// Library Management Tab
// ======================================================
async function loadLibrary() {
  const [booksRes, loansRes] = await Promise.all([
    fetch('/api/library/books'),
    fetch('/api/library/loans'),
  ]);
  const booksJson = await booksRes.json();
  const loansJson = await loansRes.json();

  document.getElementById('libBookRows').innerHTML = (booksJson.data || [])
    .map(
      (b) => `
      <tr>
        <td><strong>${escapeHTML(b.title)}</strong></td>
        <td>${escapeHTML(b.author)}</td>
        <td>${escapeHTML(b.category)}</td>
        <td><span class="cgpa-tag">${b.availableCopies} / ${b.totalCopies}</span></td>
      </tr>`
    )
    .join('');

  document.getElementById('libLoanList').innerHTML = (loansJson.data || [])
    .map(
      (l) => `
      <li>
        <span><strong>${escapeHTML(l.bookTitle)}</strong> → ${escapeHTML(l.studentName)} <span class="muted">(Due ${escapeHTML(l.dueDate)})</span></span>
        ${l.returnedAt ? `<span class="time">Returned${l.fineAmount ? ` (₹${l.fineAmount})` : ''}</span>` : `<button class="btn btn-secondary btn-sm" onclick="returnLibraryBook('${escapeHTML(l._id)}')">Return</button>`}
      </li>`
    )
    .join('');
}

window.returnLibraryBook = async function (loanId) {
  const res = await fetch(`/api/library/return/${loanId}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  if (res.ok) {
    showToast('Book returned!');
    loadLibrary();
  }
};

// ======================================================
// Fee Management Tab
// ======================================================
async function loadFees() {
  const res = await fetch('/api/fees');
  const json = await res.json();
  const s = json.summary || {};
  document.getElementById('feeStatsGrid').innerHTML = `
    <div class="card stat"><span class="label">Total Billed</span><strong>₹${Number(s.totalBilled || 0).toLocaleString()}</strong></div>
    <div class="card stat"><span class="label">Collected</span><strong style="color:var(--success)">₹${Number(s.totalCollected || 0).toLocaleString()}</strong></div>
    <div class="card stat"><span class="label">Pending Dues</span><strong class="danger-text">₹${Number(s.totalPending || 0).toLocaleString()}</strong></div>
  `;
  document.getElementById('feeRows').innerHTML = (json.data || [])
    .map((f) => {
      const total = Number(f.tuitionFee || 0) + Number(f.hostelFee || 0) + Number(f.examFee || 0);
      const due = Math.max(0, total - Number(f.amountPaid || 0));
      return `
      <tr>
        <td><code>${escapeHTML(f.studentId)}</code></td>
        <td>Sem ${f.semester}</td>
        <td>₹${total.toLocaleString()}</td>
        <td>₹${Number(f.amountPaid || 0).toLocaleString()}</td>
        <td>${escapeHTML(f.dueDate)}</td>
        <td><span class="${f.status === 'PAID' ? 'pass-badge' : 'fail-badge'}">${escapeHTML(f.status)}</span></td>
        <td>${due > 0 ? `<button class="btn btn-secondary btn-sm" onclick="recordFeePayment('${escapeHTML(f._id)}', ${due})">Record ₹${due}</button>` : '<span class="muted">Cleared</span>'}</td>
      </tr>`;
    })
    .join('');
}

window.recordFeePayment = async function (feeId, amount) {
  const res = await fetch(`/api/fees/${feeId}/pay`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount, method: 'Bank Transfer', note: 'Recorded by admin' }),
  });
  const json = await res.json();
  if (res.ok) {
    showToast(`Receipt ${json.receipt.receiptNo} recorded!`);
    loadFees();
  }
};

// ======================================================
// Wiring & Initial Load
// ======================================================
async function refreshAll() {
  await Promise.all([loadStats(), loadStudents(), loadNotifications()]);
}

document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
document.getElementById('addStudentBtn').addEventListener('click', () => {
  studentForm.reset();
  document.getElementById('studentId').value = '';
  document.getElementById('semester').value = 3;
  document.getElementById('age').value = 20;
  document.getElementById('cgpa').value = 8.0;
  document.getElementById('modalTitle').textContent = 'Enroll New Student';
  studentModal.classList.remove('hidden');
});
document.getElementById('closeModal').addEventListener('click', () => studentModal.classList.add('hidden'));
document.getElementById('cancelBtn').addEventListener('click', () => studentModal.classList.add('hidden'));

document.getElementById('addCourseBtn').addEventListener('click', () => {
  courseForm.reset();
  document.getElementById('courseId').value = '';
  document.getElementById('courseDept').value = 'CSE';
  document.getElementById('courseCredits').value = 3;
  document.getElementById('courseSem').value = 3;
  document.getElementById('courseModalTitle').textContent = 'Add New Course';
  courseModal.classList.remove('hidden');
});
document.getElementById('closeCourseModal').addEventListener('click', () => courseModal.classList.add('hidden'));
document.getElementById('cancelCourseBtn').addEventListener('click', () => courseModal.classList.add('hidden'));

document.getElementById('refreshLogsBtn').addEventListener('click', loadActivityLogs);
searchInput.addEventListener('input', loadStudents);
courseFilter.addEventListener('change', loadStudents);
sortSelect.addEventListener('change', loadStudents);

// Seed default SGPA calculator rows
addSubjectRow('Data Structures', 4, 9);
addSubjectRow('DBMS', 4, 9);
addSubjectRow('FSD Workshop-I', 1, 10);

refreshAll();

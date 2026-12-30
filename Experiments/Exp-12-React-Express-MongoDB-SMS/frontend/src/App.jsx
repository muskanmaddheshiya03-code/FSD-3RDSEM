import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ name: '', rollNo: '', email: '', course: 'B.Tech CSE', semester: 3 });
  const [status, setStatus] = useState('');

  async function loadStudents() {
    const res = await fetch(`${API_BASE}/api/students`);
    const json = await res.json();
    setStudents(json.data || []);
  }

  useEffect(() => {
    loadStudents().catch(() => setStatus('Could not reach backend API.'));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/api/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (res.ok) {
      setForm({ name: '', rollNo: '', email: '', course: 'B.Tech CSE', semester: 3 });
      setStatus('Student added successfully.');
      loadStudents();
    } else {
      setStatus(json.message || 'Failed to add student.');
    }
  }

  async function handleDelete(id) {
    const res = await fetch(`${API_BASE}/api/students/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setStatus('Student deleted.');
      loadStudents();
    }
  }

  return (
    <div className="container">
      <header>
        <h1>Student Management System</h1>
        <p>Experiment 12 • React + Express + MongoDB (Docker & Render Ready)</p>
      </header>

      <form className="card form-grid" onSubmit={handleSubmit}>
        <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Roll No" value={form.rollNo} onChange={(e) => setForm({ ...form, rollNo: e.target.value })} required />
        <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input placeholder="Course" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} required />
        <input type="number" min="1" max="8" value={form.semester} onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })} required />
        <button type="submit">+ Add Student</button>
      </form>

      {status && <p className="status">{status}</p>}

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Name</th>
              <th>Email</th>
              <th>Course</th>
              <th>Sem</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s._id}>
                <td>{s.rollNo}</td>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.course}</td>
                <td>{s.semester}</td>
                <td><button className="danger" onClick={() => handleDelete(s._id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

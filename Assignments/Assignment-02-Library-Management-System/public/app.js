const API = '/books';
let books = [];

const tableBody = document.getElementById('booksTableBody');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const modal = document.getElementById('bookModal');
const modalTitle = document.getElementById('modalTitle');
const bookForm = document.getElementById('bookForm');
const toast = document.getElementById('toast');

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 2600);
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

async function fetchBooks() {
  const res = await fetch(API);
  const json = await res.json();
  books = json.data || [];
  updateStats();
  renderBooks();
}

function updateStats() {
  document.getElementById('totalCount').textContent = books.length;
  document.getElementById('availableCount').textContent = books.filter((b) => b.status === 'Available').length;
  document.getElementById('issuedCount').textContent = books.filter((b) => b.status === 'Issued').length;
}

function renderBooks() {
  const query = searchInput.value.trim().toLowerCase();
  const statusVal = statusFilter.value;

  const filtered = books.filter((b) => {
    const matchesQuery =
      b.title.toLowerCase().includes(query) ||
      b.author.toLowerCase().includes(query) ||
      b.genre.toLowerCase().includes(query) ||
      b.isbn.toLowerCase().includes(query);
    const matchesStatus = statusVal === 'ALL' || b.status === statusVal;
    return matchesQuery && matchesStatus;
  });

  if (filtered.length === 0) {
    tableBody.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  tableBody.innerHTML = filtered
    .map(
      (b) => `
      <tr>
        <td>${b.id}</td>
        <td><strong>${escapeHTML(b.title)}</strong></td>
        <td>${escapeHTML(b.author)}</td>
        <td>${escapeHTML(b.genre)}</td>
        <td>${escapeHTML(b.isbn)}</td>
        <td>${b.year}</td>
        <td><span class="badge ${b.status.toLowerCase()}">${escapeHTML(b.status)}</span></td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="openEditModal(${b.id})">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteBook(${b.id})">Delete</button>
        </td>
      </tr>`
    )
    .join('');
}

function openAddModal() {
  bookForm.reset();
  document.getElementById('bookId').value = '';
  document.getElementById('year').value = new Date().getFullYear();
  modalTitle.textContent = 'Add New Book';
  modal.classList.remove('hidden');
}

window.openEditModal = function (id) {
  const book = books.find((b) => b.id === id);
  if (!book) return;
  document.getElementById('bookId').value = book.id;
  document.getElementById('title').value = book.title;
  document.getElementById('author').value = book.author;
  document.getElementById('genre').value = book.genre;
  document.getElementById('isbn').value = book.isbn;
  document.getElementById('year').value = book.year;
  document.getElementById('status').value = book.status;
  modalTitle.textContent = 'Edit Book Details';
  modal.classList.remove('hidden');
};

window.deleteBook = async function (id) {
  if (!confirm('Are you sure you want to delete this book?')) return;
  const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
  const json = await res.json();
  if (res.ok) {
    showToast('Book deleted successfully');
    fetchBooks();
  } else {
    showToast(json.message || 'Failed to delete book');
  }
};

bookForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('bookId').value;
  const payload = {
    title: document.getElementById('title').value,
    author: document.getElementById('author').value,
    genre: document.getElementById('genre').value,
    isbn: document.getElementById('isbn').value,
    year: Number(document.getElementById('year').value),
    status: document.getElementById('status').value,
  };

  const res = await fetch(id ? `${API}/${id}` : API, {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();

  if (res.ok) {
    modal.classList.add('hidden');
    showToast(id ? 'Book updated!' : 'Book added!');
    fetchBooks();
  } else {
    showToast(json.message || 'Operation failed');
  }
});

document.getElementById('openAddBtn').addEventListener('click', openAddModal);
document.getElementById('closeModalBtn').addEventListener('click', () => modal.classList.add('hidden'));
document.getElementById('cancelBtn').addEventListener('click', () => modal.classList.add('hidden'));
searchInput.addEventListener('input', renderBooks);
statusFilter.addEventListener('change', renderBooks);

fetchBooks();

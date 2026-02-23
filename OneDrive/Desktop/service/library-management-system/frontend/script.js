const BASE_URL = window.location.protocol === 'file:' ? 'http://localhost:5001/api' : '/api';
const BOOKS_API = `${BASE_URL}/books`;
const STUDENTS_API = `${BASE_URL}/students`;
const ISSUES_API = `${BASE_URL}/issues`;

// Global State
let currentPage = 1;
let totalPages = 1;
let currentSearchQuery = '';
let searchTimeout = null;
let animationPaused = false;
let allStudents = [];
let allAvailableBooks = [];

// DOM Elements
const loader = document.getElementById('loader');
const alertPopup = document.getElementById('alertPopup');
const alertMessage = document.getElementById('alertMessage');
const closePopup = document.getElementById('closePopup');

// --- Tab Management ---
function showTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));

    document.getElementById(tabId).classList.add('active');
    event.currentTarget.classList.add('active');

    if (tabId === 'inventoryTab') loadBooks(1);
    if (tabId === 'studentsTab') loadStudents();
    if (tabId === 'issueTab') prepareIssueTab();
    if (tabId === 'dashboardTab') loadIssues();
}

// --- Helper Functions ---
function showLoader() { loader.classList.remove('hidden'); }
function hideLoader() { loader.classList.add('hidden'); }
function showPopup(message) { alertMessage.innerText = message; alertPopup.classList.remove('hidden'); }
closePopup.onclick = () => alertPopup.classList.add('hidden');

function debounce(func, delay) {
    return (...args) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => func(...args), delay);
    };
}

// --- Book Inventory Logic ---
const bookListBody = document.getElementById('bookListBody');
const addBookForm = document.getElementById('addBookForm');
const editBookId = document.getElementById('editBookId');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');

async function loadBooks(page = 1) {
    currentPage = page;
    showLoader();
    try {
        let url = currentSearchQuery
            ? `${BOOKS_API}/search/${encodeURIComponent(currentSearchQuery)}?page=${page}&limit=10`
            : `${BOOKS_API}/all?page=${page}&limit=10`;
        const response = await fetch(url);
        const data = await response.json();
        totalPages = data.totalPages;
        displayBooks(data.books);
        updatePaginationUI(data.currentPage, data.totalPages);
    } catch (error) {
        showPopup('❌ Error loading books');
    } finally { hideLoader(); }
}

function displayBooks(books) {
    bookListBody.innerHTML = books.length ? '' : '<tr><td colspan="7">No books found.</td></tr>';
    books.forEach(book => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${book.bookId}</td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.language}</td>
            <td>${book.quantity}</td>
            <td>${book.category}</td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-secondary btn-sm" onclick="initEditBook(${JSON.stringify(book).replace(/"/g, '&quot;')})">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteBook('${book._id}')">Delete</button>
                </div>
            </td>`;
        bookListBody.appendChild(row);
    });
}

function updatePaginationUI(current, total) {
    document.getElementById('pageInfo').innerText = `Page ${current} of ${total || 1}`;
    document.getElementById('prevBtn').disabled = current <= 1;
    document.getElementById('nextBtn').disabled = current >= total;
}

addBookForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = editBookId.value;
    const bookData = {
        bookId: parseInt(document.getElementById('bookId').value),
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        language: document.getElementById('language').value,
        quantity: parseInt(document.getElementById('quantity').value),
        category: document.getElementById('category').value
    };
    showLoader();
    try {
        const url = id ? `${BOOKS_API}/update/${id}` : `${BOOKS_API}/add`;
        const method = id ? 'PUT' : 'POST';
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookData)
        });
        if (res.ok) {
            showPopup(id ? '✅ Updated!' : '✅ Added!');
            resetBookForm();
            loadBooks(currentPage);
        } else {
            const err = await res.json();
            showPopup('❌ ' + err.message);
        }
    } catch (e) { showPopup('❌ Connection Error'); }
    finally { hideLoader(); }
});

function initEditBook(book) {
    editBookId.value = book._id;
    document.getElementById('bookId').value = book.bookId;
    document.getElementById('title').value = book.title;
    document.getElementById('author').value = book.author;
    document.getElementById('language').value = book.language;
    document.getElementById('quantity').value = book.quantity;
    document.getElementById('category').value = book.category;
    submitBtn.innerText = 'Save Changes';
    cancelBtn.classList.remove('hidden');
    document.querySelector('.add-book-card h2').innerText = '📝 Edit Book';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetBookForm() {
    addBookForm.reset();
    editBookId.value = '';
    submitBtn.innerText = 'Add Book';
    cancelBtn.classList.add('hidden');
    document.querySelector('.add-book-card h2').innerText = '➕ Add Book';
}
cancelBtn.onclick = resetBookForm;

async function deleteBook(id) {
    if (!confirm('Delete this book?')) return;
    try {
        const res = await fetch(`${BOOKS_API}/delete/${id}`, { method: 'DELETE' });
        if (res.ok) { showPopup('🗑️ Deleted'); loadBooks(currentPage); }
    } catch (e) { showPopup('❌ Error'); }
}

const searchInput = document.getElementById('searchInput');
searchInput.addEventListener('input', debounce(() => {
    currentSearchQuery = searchInput.value.trim();
    loadBooks(1);
}, 300));

document.getElementById('prevBtn').onclick = () => { if (currentPage > 1) loadBooks(currentPage - 1); };
document.getElementById('nextBtn').onclick = () => { if (currentPage < totalPages) loadBooks(currentPage + 1); };

// --- Student Management Logic ---
const studentListBody = document.getElementById('studentListBody');
const addStudentForm = document.getElementById('addStudentForm');
const editStudentId = document.getElementById('editStudentId');
const studentSubmitBtn = document.getElementById('studentSubmitBtn');

async function loadStudents() {
    showLoader();
    try {
        const res = await fetch(`${STUDENTS_API}/all`);
        const students = await res.json();
        displayStudents(students);
    } catch (e) { showPopup('❌ Error loading students'); }
    finally { hideLoader(); }
}

function displayStudents(students) {
    studentListBody.innerHTML = students.length ? '' : '<tr><td colspan="5">No students found.</td></tr>';
    students.forEach(s => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${s.name}</td>
            <td>${s.studentClass}</td>
            <td>${s.rollNo}</td>
            <td>${s.schoolName || 'ST.CLARE'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-secondary btn-sm" onclick="initEditStudent(${JSON.stringify(s).replace(/"/g, '&quot;')})">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteStudent('${s._id}')">Delete</button>
                </div>
            </td>`;
        studentListBody.appendChild(row);
    });
}

addStudentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = editStudentId.value;
    const data = {
        name: document.getElementById('studentName').value,
        studentClass: document.getElementById('studentClass').value,
        rollNo: document.getElementById('studentRoll').value,
        schoolName: document.getElementById('studentSchool').value
    };
    showLoader();
    try {
        const url = id ? `${STUDENTS_API}/update/${id}` : `${STUDENTS_API}/add`;
        const method = id ? 'PUT' : 'POST';
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            showPopup(id ? '✅ Student Updated!' : '✅ Student Added!');
            resetStudentForm();
            loadStudents();
        } else {
            const err = await res.json();
            showPopup('❌ ' + err.message);
        }
    } catch (e) { showPopup('❌ Connection Error'); }
    finally { hideLoader(); }
});

function initEditStudent(s) {
    editStudentId.value = s._id;
    document.getElementById('studentName').value = s.name;
    document.getElementById('studentClass').value = s.studentClass;
    document.getElementById('studentRoll').value = s.rollNo;
    document.getElementById('studentSchool').value = s.schoolName || 'ST.CLARE';
    studentSubmitBtn.innerText = 'Save Student';
    document.getElementById('cancelStudentEdit').classList.remove('hidden');
}

function resetStudentForm() {
    addStudentForm.reset();
    editStudentId.value = '';
    studentSubmitBtn.innerText = 'Add Student';
    document.getElementById('cancelStudentEdit').classList.add('hidden');
}
document.getElementById('cancelStudentEdit').onclick = resetStudentForm;

async function deleteStudent(id) {
    if (!confirm('Delete this student?')) return;
    try {
        const res = await fetch(`${STUDENTS_API}/delete/${id}`, { method: 'DELETE' });
        if (res.ok) { showPopup('🗑️ Deleted'); loadStudents(); }
    } catch (e) { showPopup('❌ Error'); }
}

// --- Book Issue Logic ---
async function prepareIssueTab() {
    showLoader();
    try {
        const [sRes, bRes] = await Promise.all([
            fetch(`${STUDENTS_API}/all`),
            fetch(`${BOOKS_API}/all?limit=1000`)
        ]);
        allStudents = await sRes.json();
        const booksData = await bRes.json();
        allAvailableBooks = booksData.books.filter(b => b.quantity > 0);

        filterStudents('');
        filterBooks('');
    } catch (e) { showPopup('❌ Error loading data'); }
    finally { hideLoader(); }
}

function filterStudents(query) {
    const sSelect = document.getElementById('selectStudent');
    sSelect.innerHTML = '<option value="">-- Choose Student --</option>';

    const filtered = allStudents.filter(s =>
        s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.rollNo.toLowerCase().includes(query.toLowerCase())
    );

    filtered.forEach(s => sSelect.insertAdjacentHTML('beforeend', `<option value="${s._id}">${s.name} (${s.rollNo})</option>`));
}

function filterBooks(query) {
    const bSelect = document.getElementById('selectBook');
    bSelect.innerHTML = '<option value="">-- Choose Book --</option>';

    const filtered = allAvailableBooks.filter(b =>
        b.title.toLowerCase().includes(query.toLowerCase()) ||
        b.author.toLowerCase().includes(query.toLowerCase())
    );

    filtered.forEach(b =>
        bSelect.insertAdjacentHTML('beforeend', `<option value="${b._id}">${b.title} (${b.quantity} Left)</option>`)
    );
}

document.getElementById('searchStudentIssue').addEventListener('input', (e) => filterStudents(e.target.value));
document.getElementById('searchBookIssue').addEventListener('input', (e) => filterBooks(e.target.value));

document.getElementById('issueBookForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        studentId: document.getElementById('selectStudent').value,
        bookId: document.getElementById('selectBook').value
    };
    showLoader();
    try {
        const res = await fetch(`${ISSUES_API}/issue`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            showPopup('✅ Book Issued Successfully!');
            e.target.reset();
            prepareIssueTab();
        } else {
            const err = await res.json();
            showPopup('❌ ' + err.message);
        }
    } catch (e) { showPopup('❌ Connection Error'); }
    finally { hideLoader(); }
});

// --- Teacher Dashboard Logic ---
async function loadIssues() {
    showLoader();
    try {
        const res = await fetch(`${ISSUES_API}/all`);
        const issues = await res.json();
        displayIssues(issues);
    } catch (e) { showPopup('❌ Error loading dashboard'); }
    finally { hideLoader(); }
}

function displayIssues(issues) {
    const list = document.getElementById('issueListBody');
    list.innerHTML = issues.length ? '' : '<tr><td colspan="7">No issue records found.</td></tr>';
    issues.forEach(i => {
        const row = document.createElement('tr');
        const issueDate = new Date(i.issueDate).toLocaleDateString();
        const returnDate = i.returnDate ? new Date(i.returnDate).toLocaleDateString() : '-';
        const statusClass = i.status === 'Issued' ? 'status-issued' : 'status-returned';

        row.innerHTML = `
            <td>${i.student ? i.student.name : 'Unknown'}</td>
            <td>${i.student ? `${i.student.studentClass} (${i.student.schoolName || 'ST.CLARE'})` : '-'}</td>
            <td>${i.book ? i.book.title : 'Deleted Book'}</td>
            <td>${issueDate}</td>
            <td>${returnDate}</td>
            <td><span class="${statusClass}">${i.status}</span></td>
            <td>
                ${i.status === 'Issued' ? `<button class="btn btn-secondary btn-sm" onclick="returnBook('${i._id}')">Return</button>` : '-'}
            </td>`;
        list.appendChild(row);
    });
}

async function returnBook(id) {
    showLoader();
    try {
        const res = await fetch(`${ISSUES_API}/return/${id}`, { method: 'PUT' });
        if (res.ok) {
            showPopup('✅ Book Returned Successfully!');
            loadIssues();
        }
    } catch (e) { showPopup('❌ Error'); }
    finally { hideLoader(); }
}

// --- Optimized Gravity Particles Animation ---

const canvas = document.getElementById('gravityCanvas');
const ctx = canvas.getContext('2d');

let particles = [];
const particleCount = window.innerWidth < 768 ? 0 : 30; // 0 on mobile, 30 max on desktop
const mouse = { x: null, y: null, radius: 150 };
const colors = ['#000080', '#0077be', '#e6f2ff', '#adcbe3'];

window.addEventListener('mousemove', (event) => {
    mouse.x = event.x;
    mouse.y = event.y;
});

window.addEventListener('resize', () => {
    initCanvas();
});

// Pause animation on scroll for performance
window.addEventListener('scroll', () => {
    animationPaused = true;
    clearTimeout(window.scrollTimeout);
    window.scrollTimeout = setTimeout(() => {
        animationPaused = false;
    }, 150);
});

function initCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (window.innerWidth >= 768) {
        initParticles();
    } else {
        particles = [];
    }
}

class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 2 + 1;
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 30) + 1;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.opacity = Math.random() * 0.5 + 0.2;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    update() {
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        let forceDirectionX = dx / distance;
        let forceDirectionY = dy / distance;
        let maxDistance = mouse.radius;
        let force = (maxDistance - distance) / maxDistance;
        let directionX = forceDirectionX * force * this.density;
        let directionY = forceDirectionY * force * this.density;

        if (distance < mouse.radius) {
            this.x -= directionX;
            this.y -= directionY;
        } else {
            if (this.x !== this.baseX) {
                let dx = this.x - this.baseX;
                this.x -= dx / 20;
            }
            if (this.y !== this.baseY) {
                let dy = this.y - this.baseY;
                this.y -= dy / 20;
            }
        }
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
        let x = Math.random() * canvas.width;
        let y = Math.random() * canvas.height;
        particles.push(new Particle(x, y));
    }
}

function connect() {
    for (let a = 0; a < particles.length; a++) {
        for (let b = a + 1; b < particles.length; b++) {
            let dx = particles[a].x - particles[b].x;
            let dy = particles[a].y - particles[b].y;
            if (Math.abs(dx) > 100 || Math.abs(dy) > 100) continue;

            let distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 100) {
                let opacityValue = (1 - (distance / 100)) * 0.2;
                ctx.strokeStyle = `rgba(0, 119, 190, ${opacityValue})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particles[a].x, particles[a].y);
                ctx.lineTo(particles[b].x, particles[b].y);
                ctx.stroke();
            }
        }
    }
}

function animate() {
    if (!animationPaused) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].draw();
            particles[i].update();
        }
        connect();
    }
    requestAnimationFrame(animate);
}

// --- Initialization ---

initCanvas();
animate();
loadBooks(1);

// --- Database Simulation ---
// Departments available in the library
const depts = ["Computer", "Civil", "Electrical", "Mechanical", "Electronics", "AIDT"];

// Sample realistic book titles (these will rotate to make 120 books)
const titles = [
    "Modern Engineering", "Programming in C", "Structural Design", "Digital Electronics", 
    "Circuit Theory", "Thermal Engineering", "Microprocessor", "Data Structures", 
    "Surveying", "Machine Design", "AutoCAD Basics", "Power Systems", 
    "Web Development", "Construction Management", "Control Systems", "Building Materials"
];

// Load books from LocalStorage or initialize an empty array
let books = JSON.parse(localStorage.getItem('books')) || [];

// Initializing 120 Demo Books across different departments if not already created
if (books.length === 0) {
    for (let i = 1; i <= 120; i++) {
        let dept = depts[i % depts.length]; // Divide evenly among departments
        let randomTitle = titles[i % titles.length]; // Rotate through titles
        
        books.push({
            id: i,
            title: `${randomTitle} - Vol ${i}`, // Adding Volume number to make it unique
            dept: dept,
            // Using Open Library API to fetch real book covers online
            img: `https://covers.openlibrary.org/b/id/${8000000 + i}-M.jpg`, 
            total: 5,
            available: 5
        });
    }
    // Save generated books to LocalStorage
    localStorage.setItem('books', JSON.stringify(books));
}

// Get logged-in user from LocalStorage
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// --- Page Navigation Logic ---
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => page.style.display = 'none');
    // Show requested page
    document.getElementById(pageId).style.display = 'block';
    
    // Auto-render data if visiting specific pages
    if(pageId === 'books') renderBooks();
    if(pageId === 'dashboard') renderDashboard();
}

// --- Registration Logic ---
function handleRegister() {
    const user = {
        name: document.getElementById('regName').value,
        roll: document.getElementById('regRoll').value,
        dept: document.getElementById('regDept').value,
        sem: document.getElementById('regSem').value,
        mobile: document.getElementById('regMobile').value,
        pass: document.getElementById('regPass').value,
        borrowedBooks: [] // List to hold borrowed book IDs
    };

    // Check if essential fields are filled
    if(!user.roll || !user.pass) return alert("Please fill all fields");
    
    let users = JSON.parse(localStorage.getItem('users')) || [];
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
    
    alert("Registration Successful! Please Login.");
    showPage('login');
}

// --- Login Logic ---
function handleLogin() {
    const roll = document.getElementById('loginRoll').value;
    const pass = document.getElementById('loginPass').value;
    let users = JSON.parse(localStorage.getItem('users')) || [];

    // Find if user exists with matching credentials
    const user = users.find(u => u.roll === roll && u.pass === pass);
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        updateUI();
        showPage('home');
    } else {
        alert("Invalid Credentials");
    }
}

// --- Update Navbar UI ---
function updateUI() {
    // If logged in, hide Login link and show Dashboard link
    if (currentUser) {
        document.getElementById('login-link').style.display = 'none';
        document.getElementById('dash-link').style.display = 'block';
    }
}

// --- Book Rendering (With Online Images) ---
function renderBooks(filterData = books) {
    const container = document.getElementById('book-list');
    
    // If no books match search
    if (filterData.length === 0) {
        container.innerHTML = `<h2 style="grid-column: 1/-1; text-align: center; color: #666;">No Books Found!</h2>`;
        return;
    }

    // Render book cards dynamically
    container.innerHTML = filterData.map(book => `
        <div class="book-card">
            <div class="book-img-container">
                <img src="${book.img}" alt="Book Cover" onerror="this.src='https://via.placeholder.com/150?text=No+Image'">
            </div>
            <div class="book-info">
                <span class="dept-tag">${book.dept}</span>
                <h3>${book.title}</h3>
                <p>Available: <span class="stock">${book.available}</span> / ${book.total}</p>
                
                <button class="btn-request" 
                    onclick="requestBook(${book.id})" 
                    ${book.available === 0 ? 'disabled' : ''}
                    style="background: ${book.available === 0 ? '#ccc' : '#27ae60'}">
                    ${book.available === 0 ? 'Out of Stock' : '<i class="fas fa-shopping-cart"></i> Request Now'}
                </button>
            </div>
        </div>
    `).join('');
}

// --- Search Books ---
function searchBooks() {
    const term = document.getElementById('searchInput').value.toLowerCase();
    // Filter by title or department
    const filtered = books.filter(b => b.title.toLowerCase().includes(term) || b.dept.toLowerCase().includes(term));
    renderBooks(filtered);
}

// --- Request & Cancel Logic (The Core) ---
function requestBook(bookId) {
    if (!currentUser) return alert("Please login first!");

    const bookIndex = books.findIndex(b => b.id === bookId);
    
    // Check if user already has this book
    if (currentUser.borrowedBooks.includes(bookId)) return alert("You already requested this book!");

    if (books[bookIndex].available > 0) {
        books[bookIndex].available--; // Decrease stock count
        currentUser.borrowedBooks.push(bookId); // Add to student's list
        
        saveData();
        renderBooks();
        alert("Book Requested Successfully!");
    }
}

function cancelBook(bookId) {
    const bookIndex = books.findIndex(b => b.id === bookId);
    books[bookIndex].available++; // Increase stock count back
    
    // Remove from student's list
    currentUser.borrowedBooks = currentUser.borrowedBooks.filter(id => id !== bookId);
    
    saveData();
    renderDashboard();
}

// --- Data Persistence ---
function saveData() {
    localStorage.setItem('books', JSON.stringify(books));
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Update main users database
    let users = JSON.parse(localStorage.getItem('users'));
    const userIndex = users.findIndex(u => u.roll === currentUser.roll);
    users[userIndex] = currentUser;
    localStorage.setItem('users', JSON.stringify(users));
}

// --- Dashboard Logic ---
function renderDashboard() {
    const container = document.getElementById('my-books');
    if (currentUser.borrowedBooks.length === 0) {
        container.innerHTML = "<p>You haven't taken any books yet.</p>";
        return;
    }

    const myBooksData = books.filter(b => currentUser.borrowedBooks.includes(b.id));
    container.innerHTML = myBooksData.map(book => `
        <div class="book-card">
            <h3>${book.title}</h3>
            <p>Status: <span style="color:green">Approved</span></p>
            <button class="btn-cancel" onclick="cancelBook(${book.id})">Cancel / Return</button>
        </div>
    `).join('');
}

// --- Logout ---
function logout() {
    localStorage.removeItem('currentUser');
    location.reload();
}

// Load UI state on start
window.onload = updateUI;
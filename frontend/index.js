// Get API URL from environment variable or fallback to localhost for local development
const API_URL = window.location.hostname === 'localhost' 
  ? 'http://localhost:8080'
  : (window.REACT_APP_API_URL || window.API_URL || 'https://your-backend-api.herokuapp.com');

let useLocalStorage = false;

// ===== LOCAL STORAGE MANAGER =====
const StorageManager = {
  // Initialize demo data if localStorage is empty
  initDemoData: function() {
    const demoBooks = [
      { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", available: true },
      { id: 2, title: "To Kill a Mockingbird", author: "Harper Lee", available: true },
      { id: 3, title: "1984", author: "George Orwell", available: false }
    ];
    
    const demoMembers = [
      { id: 1, name: "John Doe", type: "Student", borrowedBooks: [] },
      { id: 2, name: "Jane Smith", type: "Teacher", borrowedBooks: [] }
    ];

    if (!localStorage.getItem('books')) {
      localStorage.setItem('books', JSON.stringify(demoBooks));
    }
    if (!localStorage.getItem('members')) {
      localStorage.setItem('members', JSON.stringify(demoMembers));
    }
  },

  // Get all books
  getBooks: function() {
    return JSON.parse(localStorage.getItem('books') || '[]');
  },

  // Get all members
  getMembers: function() {
    return JSON.parse(localStorage.getItem('members') || '[]');
  },

  // Add a book
  addBook: function(book) {
    const books = this.getBooks();
    const newId = Math.max(...books.map(b => b.id || 0), 0) + 1;
    const newBook = { id: newId, ...book, available: true };
    books.push(newBook);
    localStorage.setItem('books', JSON.stringify(books));
    return newBook;
  },

  // Add a member
  addMember: function(member) {
    const members = this.getMembers();
    const newId = Math.max(...members.map(m => m.id || 0), 0) + 1;
    const newMember = { id: newId, ...member, borrowedBooks: [] };
    members.push(newMember);
    localStorage.setItem('members', JSON.stringify(members));
    return newMember;
  },

  // Borrow a book
  borrowBook: function(memberName, bookTitle) {
    const books = this.getBooks();
    const members = this.getMembers();

    const book = books.find(b => b.title === bookTitle);
    const member = members.find(m => m.name === memberName);

    if (!book) {
      return { error: "Book not found" };
    }
    if (!member) {
      return { error: "Member not found" };
    }
    if (!book.available) {
      return { error: "Book is not available" };
    }

    book.available = false;
    member.borrowedBooks.push({ title: book.title, author: book.author });

    localStorage.setItem('books', JSON.stringify(books));
    localStorage.setItem('members', JSON.stringify(members));
    return { success: true, message: "Book borrowed successfully" };
  },

  // Return a book
  returnBook: function(memberName, bookTitle) {
    const books = this.getBooks();
    const members = this.getMembers();

    const book = books.find(b => b.title === bookTitle);
    const member = members.find(m => m.name === memberName);

    if (!book) {
      return { error: "Book not found" };
    }
    if (!member) {
      return { error: "Member not found" };
    }

    const borrowIndex = member.borrowedBooks.findIndex(b => b.title === bookTitle);
    if (borrowIndex === -1) {
      return { error: "Member has not borrowed this book" };
    }

    member.borrowedBooks.splice(borrowIndex, 1);
    book.available = true;

    localStorage.setItem('books', JSON.stringify(books));
    localStorage.setItem('members', JSON.stringify(members));
    return { success: true, message: "Book returned successfully" };
  },

  // Clear all data (for testing)
  clearAll: function() {
    localStorage.removeItem('books');
    localStorage.removeItem('members');
  }
};

// ===== FETCH WRAPPER WITH FALLBACK TO LOCAL STORAGE =====
function smartFetch(url, options = {}) {
  if (useLocalStorage) {
    return Promise.resolve(handleLocalStorageRequest(url, options));
  }

  return fetch(url, options)
    .then(res => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .catch(err => {
      console.warn("API unreachable, switching to local storage mode", err);
      useLocalStorage = true;
      return handleLocalStorageRequest(url, options);
    });
}

function handleLocalStorageRequest(url, options = {}) {
  const method = options.method || 'GET';
  const body = options.body ? JSON.parse(options.body) : null;

  if (method === 'GET') {
    if (url.includes('/books') && !url.includes('/borrow') && !url.includes('/return')) {
      return StorageManager.getBooks();
    }
    if (url.includes('/members')) {
      return StorageManager.getMembers();
    }
  }

  if (method === 'POST') {
    if (url.includes('/books')) {
      return StorageManager.addBook(body);
    }
    if (url.includes('/members')) {
      return StorageManager.addMember(body);
    }
    if (url.includes('/borrow')) {
      return StorageManager.borrowBook(body.memberName, body.bookTitle);
    }
    if (url.includes('/return')) {
      return StorageManager.returnBook(body.memberName, body.bookTitle);
    }
  }

  return { error: "Unknown request" };
}

// Initialize localStorage demo data on page load
window.addEventListener('DOMContentLoaded', function() {
  StorageManager.initDemoData();
  // Try to connect to API, if it fails, use localStorage
  fetch(API_URL + '/books', { method: 'GET' })
    .catch(() => {
      useLocalStorage = true;
      console.log("📦 Local Storage Mode Activated - Demo data ready");
    });
});

// --- Show Form ---
function showForm(id) {
    const wrapper = document.querySelector(".form-section-wrapper");
    const section = document.getElementById(id);

    // Hide all forms first
    document.querySelectorAll(".form-section").forEach(s => {
        s.classList.remove("show");
        s.style.opacity = 0;
        s.style.display = "none";
    });

    // Temporarily display the selected form for measurement
    section.style.display = "block";
    section.style.opacity = 0;

    // Apply expanded class immediately
    wrapper.classList.add("expanded");

    // Set wrapper width to auto to measure full width
    wrapper.style.width = 'auto';
    const contentWidth = wrapper.scrollWidth + 20; // add optional padding
    wrapper.style.width = '0'; // reset to trigger transition

    // Trigger reflow
    wrapper.offsetHeight;

    // Animate to measured width
    wrapper.style.transition = "width 0.5s ease";
    wrapper.style.width = contentWidth + "px";

    // Fade in the selected form after expansion
    setTimeout(() => {
        section.classList.add("show");
        section.style.opacity = 1;
    }, 100);

    // Load dropdowns if needed
    if (id === "borrowBook") {
        loadMembers("borrowMember");
        loadBooks("borrowTitle", true);
    }
    if (id === "returnBook") {
        loadMembers("returnMember");
        loadBooks("returnTitle", false);
    }
}

// --- Show List ---
function showList(type) {
    const wrapper = document.querySelector(".form-section-wrapper");

    // Hide all forms/sections first
    document.querySelectorAll(".form-section").forEach(s => {
        s.classList.remove("show");
        s.style.display = "none";
        s.style.opacity = 0;
    });

    wrapper.classList.add("expanded");

    let section, listElement, url;

    if (type === "books") {
        section = document.getElementById("booksOutput");
        listElement = document.getElementById("booksList");
        url = `${API_URL}/books`;
    } else if (type === "members") {
        section = document.getElementById("membersOutput");
        listElement = document.getElementById("membersList");
        url = `${API_URL}/members`;
    } else {
        section = document.getElementById(type);
        section.style.display = "block";
        section.style.opacity = 0;

        wrapper.style.width = "auto";
        const contentWidth = section.scrollWidth + 20;
        wrapper.style.width = "0";
        wrapper.offsetHeight;
        wrapper.style.transition = "width 0.5s ease";
        wrapper.style.width = contentWidth + "px";

        setTimeout(() => {
            section.classList.add("show");
            section.style.opacity = 1;
        }, 100);

        if (type === "borrowBook") {
            loadMembers("borrowMember");
            loadBooks("borrowTitle", true);
        }
        if (type === "returnBook") {
            loadMembers("returnMember");
            loadBooks("returnTitle", false);
        }
        return;
    }

    if (!section) return;

    section.style.display = "block";
    section.style.opacity = 0;
    listElement.innerHTML = "";

    smartFetch(url).then(data => {
        if (data.length === 0) {
            listElement.innerHTML = `<li>No ${type} available</li>`;
        } else {
            if (type === "books") {
                data.forEach(b => {
                    const status = b.available ? "✅ Available" : "❌ Not Available";
                    listElement.innerHTML += `<li><strong>${b.title}</strong> by ${b.author} — ${status}</li>`;
                });
            } else {
                data.forEach(m => {
                    const borrowed = m.borrowedBooks && m.borrowedBooks.length > 0
                        ? `<ul>${m.borrowedBooks.map(b => `<li>${b.title} by ${b.author}</li>`).join("")}</ul>`
                        : "<em>No books borrowed</em>";
                    listElement.innerHTML += `<li><strong>${m.name}</strong> (${m.type})<br/>Borrowed: ${borrowed}</li>`;
                });
            }
        }

        // Expand width animation
        wrapper.style.width = "auto";
        const contentWidth = section.scrollWidth + 20;
        wrapper.style.width = "0";
        wrapper.offsetHeight;
        wrapper.style.transition = "width 0.5s ease";
        wrapper.style.width = contentWidth + "px";

        // Fade in
        setTimeout(() => {
            section.classList.add("show");
            section.style.opacity = 1;
        }, 100);
    });
}

// --- Load Members ---
function loadMembers(selectId) {
  smartFetch(`${API_URL}/members`).then(data => {
    const select = document.getElementById(selectId);
    select.innerHTML = "";
    if (data.length === 0) select.innerHTML = `<option value="">No members</option>`;
    else data.forEach(m => {
      select.innerHTML += `<option value="${m.name}">${m.name} (${m.type})</option>`;
    });
  });
}
//Collapse Button
function collapseForm() {
  const wrapper = document.querySelector(".form-section-wrapper");

  // Hide all forms
  document.querySelectorAll(".form-section").forEach(s => {
    s.classList.remove("show");
    s.style.display = "none";
    s.style.opacity = 0;
  });

  // Collapse the panel
  wrapper.style.transition = "width 0.5s ease";
  wrapper.style.width = "0";
  wrapper.classList.remove("expanded");
}

// --- Load Books ---
function loadBooks(selectId, onlyAvailable) {
  smartFetch(`${API_URL}/books`).then(data => {
    const select = document.getElementById(selectId);
    select.innerHTML = "";
    let filtered = onlyAvailable ? data.filter(b => b.available) : data.filter(b => !b.available);
    if (filtered.length === 0) select.innerHTML = `<option value="">No books</option>`;
    else filtered.forEach(b => {
      select.innerHTML += `<option value="${b.title}">${b.title} by ${b.author}</option>`;
    });
  });
}

// --- Add Book ---
function addBook() {
  const title = document.getElementById("bookTitle").value;
  const author = document.getElementById("bookAuthor").value;
  if (!title || !author) return alert("Please provide book title and author!");
  
  smartFetch(`${API_URL}/books`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, author })
  }).then(data => {
    if (data.error) alert("❌ " + data.error);
    else {
      alert(`✅ Book added: ${data.title} by ${data.author}`);
      loadBooks("borrowTitle", true);
      loadBooks("returnTitle", false);
    }
    document.getElementById("bookTitle").value = "";
    document.getElementById("bookAuthor").value = "";
  });
}

// --- Add Member ---
function addMember() {
  const name = document.getElementById("memberName").value;
  const type = document.getElementById("memberType").value;
  if (!name) return alert("Please provide member name!");
  
  smartFetch(`${API_URL}/members`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, type })
  }).then(data => {
    if (data.error) alert("❌ " + data.error);
    else {
      alert(`✅ Member registered: ${data.name} (${data.type})`);
      loadMembers("borrowMember");
      loadMembers("returnMember");
    }
    document.getElementById("memberName").value = "";
  });
}

// --- Borrow Book ---
function borrowBook() {
  const memberName = document.getElementById("borrowMember").value;
  const bookTitle = document.getElementById("borrowTitle").value;
  if (!memberName || !bookTitle) return alert("Please provide both member name and book title!");
  
  smartFetch(`${API_URL}/borrow`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ memberName, bookTitle })
  }).then(data => {
    if (data.error) alert("❌ " + data.error);
    else {
      alert("✅ Book borrowed!");
      loadBorrowedBooks();
    }
  });
}

// --- Return Book ---
function returnBook() {
  const memberName = document.getElementById("returnMember").value;
  const bookTitle = document.getElementById("returnTitle").value;
  if (!memberName || !bookTitle) return alert("Please select a member and a book!");
  
  smartFetch(`${API_URL}/return`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ memberName, bookTitle })
  }).then(data => {
    if (data.error) alert("❌ " + data.error);
    else alert("✅ " + data.message);
  });
}

// --- Load Borrowed Books ---
function loadBorrowedBooks() {
  const memberName = document.getElementById("returnMember").value;
  const bookDropdown = document.getElementById("returnTitle");
  if (!memberName) return;

  smartFetch(`${API_URL}/members`).then(members => {
    const member = members.find(m => m.name === memberName);
    bookDropdown.innerHTML = "";
    if (member && member.borrowedBooks && member.borrowedBooks.length > 0) {
      member.borrowedBooks.forEach(b => {
        const option = document.createElement("option");
        option.value = b.title;
        option.textContent = `${b.title} by ${b.author}`;
        bookDropdown.appendChild(option);
      });
    } else {
      const option = document.createElement("option");
      option.textContent = "No borrowed books";
      option.disabled = true;
      option.selected = true;
      bookDropdown.appendChild(option);
    }
  });
}

// --- Exit System ---
function exitSystem() {
  if (confirm("Are you sure you want to exit?")) {
    window.location.replace("about:blank");
  }
}

/* 🌙 Dark Mode Toggle */
// --- Dark Mode Toggle ---
const toggle = document.getElementById("darkModeToggle");
toggle.addEventListener("change", () => {
  document.body.classList.toggle("dark-mode", toggle.checked);
});

// --- Toggle Demo Info ---
function toggleDemoInfo() {
  const demoInfo = document.getElementById("demoInfo");
  if (demoInfo.style.display === "none") {
    demoInfo.style.display = "block";
  } else {
    demoInfo.style.display = "none";
  }
}
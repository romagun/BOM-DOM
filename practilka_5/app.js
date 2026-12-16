// ============================================================
// Практическая работа №5. app.js (Полный итоговый вариант)
// ============================================================

// --- 5.1. События документа и окна ---

// 1. Вывод ширины окна при изменении размера (resize)
window.addEventListener("resize", function() {
    console.log("Ширина окна (innerWidth):", window.innerWidth);
});

let originalTitle = document.title;

document.addEventListener("visibilitychange", function() {
    if (document.hidden) {
        document.title = "Вернись";
    } else {
        document.title = originalTitle; 
    }
});


//5.3 и 5.4

async function init() {
    try {
        await library.load(); 
        
        renderAuth();
        refresh();
        renderHistory();
    } catch (error) {
        // Если произошла ошибка, выводим её на страницу
        document.body.insertAdjacentHTML(
            'afterbegin', 
            `<p style="color:red; font-weight:bold;">Не удалось загрузить данные: ${error.message}</p>`
        );
    }
}



function createRow(book) {
    let tr = document.createElement('tr');
    tr.className = "book";
    tr.dataset.id = book.id;
    tr.dataset.genre = book.genre;
    tr.dataset.available = book.available;
    
    let ratingText = book.rating ? "★".repeat(Math.round(book.rating)) : "";
    
    let html = `
        <td class="title">${book.title}</td>
        <td class="author">${book.author}</td>
        <td class="year">${book.year}</td>
        <td class="genre">${book.genre}</td>
        <td class="rating">${ratingText}</td>
        <td><button class="take" type="button" ${book.available ? '' : 'disabled'}>${book.available ? 'Взять' : 'Выдана'}</button></td>
    `;
    tr.innerHTML = html;
    return tr;
}

function renderCatalog(list) {
    let tbody = document.querySelector('#books tbody');
    tbody.innerHTML = "";
    list.forEach(book => {
        tbody.append(createRow(book));
    });
}

let state = { query: "", genre: "", sortKey: null, sortDir: 1 };

function refresh() {
    let list = library.find(state);
    renderCatalog(list);
}



document.querySelector('#books thead').addEventListener('click', function(e) {
    let th = e.target.closest('th[data-sort]');
    if (!th) return;
    
    let key = th.dataset.sort;
    if (state.sortKey === key) {
        state.sortDir *= -1;
    } else {
        state.sortKey = key;
        state.sortDir = 1;
    }
    refresh();
});

document.querySelector('#books tbody').addEventListener('click', function(e) {
    let btn = e.target.closest('.take');
    if (!btn) return;
    
    let bookId = Number(btn.closest('tr').dataset.id);
    try {
        library.takeBook(bookId);
        alert("Книга успешно взята!");
        refresh();
        renderHistory();
    } catch (error) {
        alert(error.message);
    }
});


// Авторизация

function renderAuth() {
    let authBlock = document.querySelector('#auth');
    let loginForm = document.querySelector('#login');
    
    if (library.currentUser) {
        authBlock.innerHTML = `Здравствуйте, ${library.currentUser.name}! <button id="logout-btn">Выйти</button>`;
        loginForm.classList.add('hidden');
        
        document.querySelector('#logout-btn').addEventListener('click', function() {
            library.logout();
            renderAuth();
            renderHistory();
        });
    } else {
        authBlock.innerHTML = `Гость. <button id="login-btn">Войти</button>`;
        loginForm.classList.add('hidden');
        
        document.querySelector('#login-btn').addEventListener('click', function() {
            loginForm.classList.toggle('hidden');
        });
    }
}

document.querySelector('#login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    let form = e.target;
    let login = form.querySelector('input[name="login"]').value;
    let pass = form.querySelector('input[name="password"]').value;
    let errorBlock = document.querySelector('#login-error');

    try {
        library.login(login, pass);
        errorBlock.textContent = "";
        form.reset();
        renderAuth();
        renderHistory();
    } catch (err) {
        errorBlock.textContent = err.message;
    }
});


//Добавление книги

document.querySelector('#add-form').addEventListener('submit', function(e) {
    e.preventDefault();
    let form = e.target;
    let formData = Object.fromEntries(new FormData(form));
    let errorBlock = document.querySelector('#add-error');

    try {
        library.addBook(formData);
        errorBlock.textContent = "";
        form.reset();
        refresh();
    } catch (err) {
        errorBlock.textContent = err.message;
    }
});


//История и возврат

function renderHistory() {
    let myBlock = document.querySelector('#my');
    let oldHistory = document.querySelector('#history-container');
    if (oldHistory) oldHistory.remove();

    if (!library.currentUser) {
        document.querySelector('#my-list').innerHTML = "";
        return;
    }

    let active = library.getActiveLoans(library.currentUser.id);
    let myList = document.querySelector('#my-list');
    myList.innerHTML = "";
    
    active.forEach(loan => {
        let book = library.books.find(b => b.id === loan.bookId);
        let li = document.createElement('li');
        li.innerHTML = `${book.title} — взята ${loan.takenAt} <button class="return-btn" data-loan-id="${loan.id}">Вернуть</button>`;
        myList.append(li);
    });

    let historyLoans = library.getHistory(library.currentUser.id);
    if (historyLoans.length > 0) {
        let container = document.createElement('div');
        container.id = "history-container";
        container.innerHTML = "<h3>История</h3><ul id='history'></ul>";
        myBlock.append(container);

        let historyUl = container.querySelector('#history');
        historyLoans.forEach(loan => {
            let book = library.books.find(b => b.id === loan.bookId);
            let ratingStars = loan.rating ? "★".repeat(loan.rating) : "Без оценки";
            let li = document.createElement('li');
            li.innerHTML = `${book.title} — ${ratingStars} <select class="rate-select" data-loan-id="${loan.id}"><option value="">Оценить</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option></select>`;
            historyUl.append(li);
        });
    }
}

document.querySelector('#my').addEventListener('click', function(e) {
    let btn = e.target.closest('.return-btn');
    if (!btn) return;
    try {
        library.returnBook(Number(btn.dataset.loanId));
        renderHistory();
        refresh();
    } catch (err) {
        alert(err.message);
    }
});

document.querySelector('#my').addEventListener('change', function(e) {
    let select = e.target.closest('.rate-select');
    if (!select) return;
    try {
        library.rateLoan(Number(select.dataset.loanId), Number(select.value));
        renderHistory();
    } catch (err) {
        alert(err.message);
    }
});


//Запуск приложения после загрузки DOM
document.addEventListener("DOMContentLoaded", init);
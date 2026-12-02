
// Состояние
let state = {
    query: "",
    genre: "",
    sortKey: null,
    sortDir: 1
};

// Отрисовка каталога
function createRow(book) {
    let tr = document.createElement('tr');
    tr.className = "book";
    tr.dataset.id = book.id;
    tr.dataset.genre = book.genre;
    tr.dataset.available = book.available;
    
    // Звезды (если рейтинг есть)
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

function refresh() {
    let list = library.find(state);
    renderCatalog(list);
}

//4.2. Делегирование сортировки
document.querySelector('#books thead').addEventListener('click', function(e) {
    let th = e.target.closest('th[data-sort]');
    if (!th) return;

    let key = th.dataset.sort;
    if (state.sortKey === key) {
        state.sortDir = state.sortDir * -1;
    } else {
        state.sortKey = key;
        state.sortDir = 1;
    }
    refresh();
});

//4.2. Делегирование кнопки "Взять"
document.querySelector('#books tbody').addEventListener('click', function(e) {
    let btn = e.target.closest('.take');
    if (!btn) return;
    
    let tr = btn.closest('tr');
    let bookId = Number(tr.dataset.id);
    take(bookId);
});

//4.3. Вход и выход
function renderAuth() {
    let authBlock = document.querySelector('#auth');
    let loginForm = document.querySelector('#login');
    
    if (library.currentUser) {
        authBlock.innerHTML = `Здравствуйте, ${library.currentUser.name}! <button id="logout-btn">Выйти</button>`;
        loginForm.classList.add('hidden');
        // Обработчик выхода
        document.querySelector('#logout-btn').addEventListener('click', function() {
            library.logout();
            renderAuth();
            renderMyBooks();
            renderHistory();
        });
    } else {
        authBlock.innerHTML = `Гость. <button id="login-btn">Войти</button>`;
        loginForm.classList.add('hidden');
        // Обработчик входа
        document.querySelector('#login-btn').addEventListener('click', function() {
            loginForm.classList.toggle('hidden');
        });
    }
}

// Обработка формы входа
document.querySelector('#login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    let form = e.target;
    let loginInput = form.querySelector('input[name="login"]').value;
    let passInput = form.querySelector('input[name="password"]').value;
    let errorBlock = document.querySelector('#login-error');

    try {
        library.login(loginInput, passInput);
        errorBlock.textContent = "";
        form.reset();
        renderAuth();
        renderMyBooks();
        renderHistory();
    } catch (err) {
        errorBlock.textContent = err.message;
    }
});

//4.4. Добавление книги
document.querySelector('#add-form').addEventListener('submit', function(e) {
    e.preventDefault();
    let form = e.target;
    let formData = Object.fromEntries(new FormData(form));
    let errorBlock = document.querySelector('#add-error');

    try {
        library.addBook(formData);
        errorBlock.textContent = "";
        form.reset();
        refresh(); // Перерисовываем каталог
    } catch (err) {
        errorBlock.textContent = err.message;
    }
});

//4.5. История, возврат и оценка
function renderHistory() {
    let myBlock = document.querySelector('#my'); // Секция "Мои книги"
    
    // Удаляем старую историю, если есть
    let oldHistory = document.querySelector('#history-container');
    if (oldHistory) oldHistory.remove();

    if (!library.currentUser) return;

    // Активные выдачи
    let active = library.getActiveLoans(library.currentUser.id);
    let myList = document.querySelector('#my-list');
    myList.innerHTML = "";
    active.forEach(loan => {
        let book = library.books.find(b => b.id === loan.bookId);
        let li = document.createElement('li');
        li.innerHTML = `${book.title} — взята ${loan.takenAt} 
            <button class="return-btn" data-loan-id="${loan.id}">Вернуть</button>`;
        myList.append(li);
    });

    // История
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
            li.innerHTML = `${book.title} — ${ratingStars} 
                <select class="rate-select" data-loan-id="${loan.id}">
                    <option value="">Оценить</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                </select>`;
            historyUl.append(li);
        });
    }
}

// Обработчик кнопок "Вернуть" (делегирование)
document.querySelector('#my').addEventListener('click', function(e) {
    let btn = e.target.closest('.return-btn');
    if (!btn) return;

    let loanId = Number(btn.dataset.loanId);
    try {
        library.returnBook(loanId);
        renderHistory(); // Перерисовываем
        refresh(); // Обновляем каталог (книга стала доступной)
    } catch (err) {
        alert(err.message);
    }
});

// Обработчик выбора оценки (change)
document.querySelector('#my').addEventListener('change', function(e) {
    let select = e.target.closest('.rate-select');
    if (!select) return;

    let loanId = Number(select.dataset.loanId);
    let rating = Number(select.value);
    if (!rating) return;

    try {
        library.rateLoan(loanId, rating);
        renderHistory(); // Перерисовываем историю, чтобы звезды обновились
    } catch (err) {
        alert(err.message);
    }
});

// Вспомогательные функции
function take(bookId) {
    try {
        library.takeBook(bookId);
        alert("Книга успешно взята!");
        refresh();
        renderHistory();
    } catch (error) {
        alert(error.message);
    }
}

function renderMyBooks() {
    renderHistory(); // Объединяем логику
}

// Инициализация
renderAuth();
refresh();
renderHistory();
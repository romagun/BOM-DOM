// 3.4. Страница: поиск, фильтр, сортировка

// 1. Состояние страницы
let state = {
    query: "",
    genre: "",
    sortKey: null,
    sortDir: 1
};

// 2. Функция перерисовки каталога
function refresh() {
    let list = library.find(state);
    renderCatalog(list);
}


function createRow(book) {
    let tr = document.createElement('tr');
    tr.className = "book";
    tr.dataset.id = book.id;
    tr.dataset.genre = book.genre;
    tr.dataset.available = book.available;
    
    let html = `
        <td class="title">${book.title}</td>
        <td class="author">${book.author}</td>
        <td class="year">${book.year}</td>
        <td class="genre">${book.genre}</td>
        <td class="rating">${book.rating}</td>
        <td><button class="take" type="button" ${book.available ? '' : 'disabled'}>${book.available ? 'Взять' : 'Выдана'}</button></td>
    `;
    tr.innerHTML = html;
    
    // 3.5. Подписка на кнопку "Взять"
    let btn = tr.querySelector('.take');
    btn.addEventListener('click', function() {
        take(book.id);
    });

    return tr;
}

function renderCatalog(list) {
    let tbody = document.querySelector('#books tbody');
    tbody.innerHTML = "";
    list.forEach(book => {
        tbody.append(createRow(book));
    });
}

// 3. Подписки на элементы управления
let searchForm = document.querySelector('#search-form');
let searchInput = document.querySelector('input[name="q"]');
let genreSelect = document.querySelector('select[name="genre"]');

// Поле поиска (событие input)
searchInput.addEventListener('input', function(e) {
    state.query = e.target.value;
    refresh();
});

// Выбор жанра (событие change)
genreSelect.addEventListener('change', function(e) {
    state.genre = e.target.value;
    refresh();
});

// Форма не должна перезагружать страницу
searchForm.addEventListener('submit', function(e) {
    e.preventDefault();
});

// Клик по заголовку таблицы (сортировка)
let ths = document.querySelectorAll('th[data-sort]');
ths.forEach(th => {
    th.addEventListener('click', function() {
        let key = th.dataset.sort;
        // Если кликнули по тому же столбцу - меняем направление
        if (state.sortKey === key) {
            state.sortDir = state.sortDir * -1;
        } else {
            state.sortKey = key;
            state.sortDir = 1;
        }
        refresh();
    });
});

// 3.5. Функция взятия книги
function take(bookId) {
    try {
        library.takeBook(bookId);
        alert("Книга успешно взята!");
        refresh(); // Обновляем таблицу
        renderMyBooks(); // Обновляем список "Мои книги"
    } catch (error) {
        alert(error.message);
    }
}

// 3.5. Отрисовка "Моих книг" через getActiveLoans
function renderMyBooks() {
    let myList = document.querySelector('#my-list');
    if (!myList) return;
    
    myList.innerHTML = "";
    
    // Если нет пользователя, ничего не рисуем
    if (!library.currentUser) return;

    let activeLoans = library.getActiveLoans(library.currentUser.id);
    
    if (activeLoans.length === 0) {
        let li = document.createElement('li');
        li.textContent = "Нет активных книг";
        myList.append(li);
        return;
    }

    activeLoans.forEach(loan => {
        let book = library.books.find(b => b.id === loan.bookId);
        if (book) {
            let li = document.createElement('li');
            li.textContent = book.title + " — взята " + loan.takenAt;
            myList.append(li);
        }
    });
}

// 3.5. Пока нет входа, ставим первого пользователя
library.currentUser = users[0];
// Обновляем текст авторизации на странице (чтобы было видно, кто вошел)
document.querySelector('#auth').textContent = "Здравствуйте, " + library.currentUser.name + "!";

// Запускаем при загрузке
refresh();
renderMyBooks();
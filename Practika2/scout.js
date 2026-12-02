// 1.6. «Разведчики»

// Все строки таблицы
function getBookRows() {
    return document.querySelectorAll('tr.book');
}

// Строка по data-id
function getRowBookById(id) {
    let rows = document.querySelectorAll('tr.book');
    for (let i = 0; i < rows.length; i++) {
        if (rows[i].dataset.id == id) {
            return rows[i];
        }
    }
    return null;
}

// Названия доступных книг
function getAvailableTitles() {
    let rows = document.querySelectorAll('tr.book[data-available="true"]');
    let arr = [];
    for (let i = 0; i < rows.length; i++) {
        arr.push(rows[i].querySelector('.title').textContent);
    }
    return arr;
}

// Поиск по автору
function findByAuthor(text) {
    let rows = document.querySelectorAll('tr.book');
    let res = [];
    let search = text.toLowerCase();
    for (let i = 0; i < rows.length; i++) {
        let author = rows[i].querySelector('.author').textContent.toLowerCase();
        if (author.indexOf(search) !== -1) {
            res.push(rows[i].querySelector('.title').textContent);
        }
    }
    return res;
}

// Строка по кнопке
function getRowFromButton(btn) {
    return btn.closest('tr');
}

// Массив объектов из строк таблицы
function readBooks() {
    let rows = document.querySelectorAll('tr.book');
    let result = [];
    for (let i = 0; i < rows.length; i++) {
        let r = rows[i];
        let obj = {
            id: Number(r.dataset.id),
            title: r.querySelector('.title').textContent,
            author: r.querySelector('.author').textContent,
            year: Number(r.querySelector('.year').textContent),
            genre: r.querySelector('.genre').textContent,
            rating: Number(r.querySelector('.rating').textContent),
            available: r.dataset.available === "true"
        };
        result.push(obj);
    }
    return result;
}

// Уровень B: массив id из #my-list
function getMyBookIds() {
    let items = document.querySelector('#my-list').children;
    let ids = [];
    for (let i = 0; i < items.length; i++) {
        ids.push(Number(items[i].dataset.bookId));
    }
    return ids;
}
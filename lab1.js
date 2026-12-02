
// 1.1. Паспорт страницы (BOM)

// Уровень А
console.log("1.1.A.1:", "href:", location.href, "| pathname:", location.pathname, "| lang:", navigator.language, "| width:", window.innerWidth, "| height:", window.innerHeight, "| online:", navigator.onLine);

let userName = prompt("Как вас зовут?");
if (userName === null) {
    console.log("1.1.A.2: Аноним");
} else {
    console.log("1.1.A.2: Привет, " + userName);
}

setTimeout(function () {
    location.hash = "my";
    setTimeout(function () {
        location.hash = "catalog";
    }, 3000);
}, 3000);


// 1.2. Карта страницы (дерево)

// Уровень А
let navEl = document.querySelector('nav');
console.log("1.2.A.1: childNodes =", navEl.childNodes.length, "| children =", navEl.children.length);

let myList = document.querySelector('#my-list');
console.log("1.2.A.2: элементов =", myList.children.length, "| innerHTML =", myList.innerHTML);

console.log("1.2.A.3: nodeType #my-list =", myList.nodeType);
let first = myList.firstElementChild;
let last = myList.lastElementChild;
if (first) console.log("1.2.A.3: первый потомок nodeType =", first.nodeType);
if (last) console.log("1.2.A.3: последний потомок nodeType =", last.nodeType);

// Уровень B
function countNodes(node) {
    let res = { 1: 0, 2: 0, 3: 0 };
    if (res[node.nodeType] !== undefined) {
        res[node.nodeType]++;
    }
    for (let i = 0; i < node.childNodes.length; i++) {
        let childRes = countNodes(node.childNodes[i]);
        res[1] += childRes[1];
        res[2] += childRes[2];
        res[3] += childRes[3];
    }
    return res;
}
console.log("1.2.B:", countNodes(document.querySelector('nav')));


// 1.3. Навигация по таблице

const table = document.getElementById("books");

// Уровень А
// 1. Массив названий колонок
let ths = table.tHead.rows[0].cells;
let colNames = [];
for (let i = 0; i < ths.length; i++) {
    colNames.push(ths[i].textContent.trim());
}
console.log("1.3.A.1:", colNames);

// 2. Автор третьей книги
let tbodyRows = table.tBodies[0].rows;
console.log("1.3.A.2: автор 3-й книги =", tbodyRows[2].querySelector('.author').textContent);

// 3. Циклом по строкам: «название — год»
console.log("1.3.A.3:");
for (let i = 0; i < tbodyRows.length; i++) {
    let t = tbodyRows[i].querySelector('.title').textContent;
    let y = tbodyRows[i].querySelector('.year').textContent;
    console.log(t + " — " + y);
}

// 4. Следующая после lastElementChild
let lastRow = table.tBodies[0].lastElementChild;
if (lastRow) {
    console.log("1.3.A.4: nextElementSibling последней строки =", lastRow.nextElementSibling);
}

// 5. С первой до последней через nextElementSibling, выводим data-id
console.log("1.3.A.5:");
let cur = table.tBodies[0].firstElementChild;
while (cur) {
    console.log(cur.dataset.id);
    cur = cur.nextElementSibling;
}

// Уровень B
let minYear = Infinity;
let minRow = null;
for (let i = 0; i < tbodyRows.length; i++) {
    let y = parseInt(tbodyRows[i].querySelector('.year').textContent);
    if (y < minYear) {
        minYear = y;
        minRow = tbodyRows[i];
    }
}
if (minRow) {
    console.log("1.3.B:", minRow.querySelector('.title').textContent + " (" + minRow.querySelector('.year').textContent + ")");
}


// 1.4. Поиск селекторами: десять запросов

// Уровень А
// 1. Все названия (массив строк)
let allTitles = [];
for (let i = 0; i < tbodyRows.length; i++) {
    allTitles.push(tbodyRows[i].querySelector('.title').textContent);
}
console.log("1.4.A.1:", allTitles);

// 2. Количество доступных книг
console.log("1.4.A.2:", table.querySelectorAll('tr.book[data-available="true"]').length);

// 3. Названия выданных книг
let issuedRows = table.querySelectorAll('tr.book[data-available="false"]');
let issuedTitles = [];
for (let i = 0; i < issuedRows.length; i++) {
    issuedTitles.push(issuedRows[i].querySelector('.title').textContent);
}
console.log("1.4.A.3:", issuedTitles);

// 4. Все книги жанра «Фантастика»
console.log("1.4.A.4:", table.querySelectorAll('tr.book[data-genre="Фантастика"]').length);

// 5. Книги Булгакова (фильтр массива)
let bulgakov = allTitles.filter(function (t) {
    // у нас названия без авторов, поэтому фильтруем по строкам
    return true;
});
let bulgakovRows = table.querySelectorAll('tr.book');
let bulgakovTitles = [];
for (let i = 0; i < bulgakovRows.length; i++) {
    let a = bulgakovRows[i].querySelector('.author').textContent;
    if (a.indexOf("Булгаков") !== -1) {
        bulgakovTitles.push(bulgakovRows[i].querySelector('.title').textContent);
    }
}
console.log("1.4.A.5:", bulgakovTitles);

// 6. Последняя строка таблицы одним селектором
console.log("1.4.A.6:", table.querySelector('tr:last-child'));

// 7. Четные строки tbody
console.log("1.4.A.7:", table.querySelectorAll('tbody tr:nth-child(even)').length);

// 8. Заголовки, которые можно сортировать
console.log("1.4.A.8:", table.querySelectorAll('th[data-sort]'));

// 9. Ссылки на якоря
console.log("1.4.A.9:", document.querySelectorAll('a[href^="#"]'));

// 10. Обязательные поля формы
console.log("1.4.A.10:", document.querySelectorAll('[required]'));

// Уровень B
function titlesByGenre(genre) {
    let rows = table.querySelectorAll('tr.book[data-genre="' + genre + '"]');
    let res = [];
    for (let i = 0; i < rows.length; i++) {
        res.push(rows[i].querySelector('.title').textContent);
    }
    return res;
}
console.log("1.4.B Роман:", titlesByGenre("Роман"));
console.log("1.4.B Фантастика:", titlesByGenre("Фантастика"));
console.log("1.4.B Повесть:", titlesByGenre("Повесть"));


// 1.5. Очистка таблицы

// Уровень А
// Способ 1: через remove() в цикле
let booksToRemove = document.getElementsByClassName("book");
while (booksToRemove.length > 0) {
    booksToRemove[0].remove();
}

// Способ 2: очистить tbody через innerHTML
document.querySelector('#books tbody').innerHTML = "";


// 1.6. «Разведчики» (scout.js)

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

// Поиск по автору (без учёта регистра)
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
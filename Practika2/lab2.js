// 2.1. Текст и разметка

// 1. Замена заголовка h1
document.querySelector('h1').textContent = "Библиотека колледжа";

// 2. Запись текущего года в подвал
let currentYear = new Date().getFullYear();
document.querySelector('#year').textContent = currentYear;

// 3. Приветствие через textContent и ссылка через insertAdjacentHTML
let authBlock = document.querySelector('#auth');
authBlock.textContent = "Здравствуйте, Анна!";
authBlock.insertAdjacentHTML("beforeend", ' <a href="#">Выйти</a>');

// 4. Два варианта с тегом <b>
// Вариант А (через textContent) - теги выводятся как текст
authBlock.textContent = "Здравствуйте, <b>Анна</b>!";
// Вариант Б (через innerHTML) - тег <b> срабатывает, текст жирный
authBlock.innerHTML = "Здравствуйте, <b>Анна</b>!";
/*
Объяснение:
textContent воспринимает строку как простой текст, поэтому теги <b> и </b> 
выводятся на экран буквально.
innerHTML парсит строку как HTML-код, поэтому браузер создает реальный 
жирный текст.
*/


// 2.2. Атрибуты и data-*

// 1. Значения data-sort всех заголовков
let sortableThs = document.querySelectorAll('th[data-sort]');
sortableThs.forEach(th => {
    console.log("2.2.A.1:", th.dataset.sort);
});

// 2. Атрибут title для кнопок .take
let takeButtons = document.querySelectorAll('.take');
takeButtons.forEach(btn => {
    if (btn.disabled) {
        btn.title = "Книга выдана";
    } else {
        btn.title = "Взять книгу";
    }
});

// 3. "Вернуть" книгу с id=6
let row6 = document.querySelector('tr[data-id="6"]');
if (row6) {
    row6.dataset.available = "true";
    let btn6 = row6.querySelector('.take');
    btn6.disabled = false;
    btn6.textContent = "Взять";
}


// 2.3. Классы и стили

// 1. Подсветка строк с рейтингом >= 4.5
let allRows = document.querySelectorAll('tr.book');
allRows.forEach(row => {
    let ratingCell = row.querySelector('.rating');
    let rating = parseFloat(ratingCell.textContent);
    if (rating >= 4.5) {
        row.classList.add('highlight');
    }
});

// 2. Показ и скрытие формы входа
let loginForm = document.querySelector('#login');
loginForm.classList.remove('hidden'); // показать
setTimeout(() => {
    loginForm.classList.add('hidden'); // скрыть через 2 сек
}, 2000);

// 3. Класс highlight у первой строки
let firstRow = document.querySelector('tr.book');
console.log("2.3.A.3: has highlight?", firstRow.classList.contains('highlight'));
console.log("2.3.A.3: className =", firstRow.className);

// 4. Прозрачность для недоступных книг
let unavailableRows = document.querySelectorAll('tr.book[data-available="false"]');
unavailableRows.forEach(row => {
    row.style.opacity = "0.5";
});
// Убираем
unavailableRows.forEach(row => {
    row.style.removeProperty("opacity");
});


// 2.4. Создаём и перемещаем элементы

let myList = document.querySelector('#my-list');

// 1. В конец списка
let li1 = document.createElement('li');
li1.textContent = "Гиперион";
myList.append(li1);

// 2. В начало списка
let li2 = document.createElement('li');
li2.textContent = "Война и мир";
myList.prepend(li2);

// 3. После первого
let li3 = document.createElement('li');
li3.textContent = "Собачье сердце";
let firstLi = myList.firstElementChild;
if (firstLi) {
    firstLi.after(li3);
}

// 4. Удалить последний
let lastLi = myList.lastElementChild;
if (lastLi) {
    lastLi.remove();
}

// 5. Заменить второй
let secondLi = myList.children[1];
if (secondLi) {
    let li5 = document.createElement('li');
    li5.textContent = "Солярис";
    secondLi.replaceWith(li5);
}

// 6. Копия первой строки каталога
let firstCatalogRow = document.querySelector('tr.book');
if (firstCatalogRow) {
    let cloneRow = firstCatalogRow.cloneNode(true);
    cloneRow.dataset.id = "7";
    cloneRow.querySelector('.title').textContent = "Копия";
    document.querySelector('#books tbody').append(cloneRow);
}


// 2.5. Каталог из массива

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
    return tr;
}

function renderCatalog(list) {
    let tbody = document.querySelector('#books tbody');
    tbody.innerHTML = ""; // Очищаем
    list.forEach(book => {
        let newRow = createRow(book);
        tbody.append(newRow);
    });
}
// 2.6. «Мои книги» из loans

function renderMyBooks(userId) {
    let myListElement = document.querySelector('#my-list');
    myListElement.innerHTML = ""; // Очистить старый список
    
    let userLoans = loans.filter(loan => loan.userId === userId && loan.returnedAt === null);
    
    if (userLoans.length === 0) {
        let emptyLi = document.createElement('li');
        emptyLi.textContent = "Нет активных книг";
        myListElement.append(emptyLi);
        return;
    }

    userLoans.forEach(loan => {
        let book = books.find(b => b.id === loan.bookId);
        if (book) {
            let li = document.createElement('li');
            li.textContent = book.title + " — взята " + loan.takenAt;
            myListElement.append(li);
        }
    });
}
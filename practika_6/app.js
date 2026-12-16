let state = { query: "", genre: "", sortKey: null, sortDir: 1 };

//Отрисовка
function createRow(book) {
    let ratingText = book.rating ? "★".repeat(Math.round(book.rating)) : "";
    
    // Создаем строку через jQuery
    let $tr = $("<tr>", {
        class: "book",
        "data-id": book.id,
        "data-genre": book.genre,
        "data-available": book.available
    });

    // Добавляем ячейки
    $tr.append(
        $("<td>", { class: "title", text: book.title }),
        $("<td>", { class: "author", text: book.author }),
        $("<td>", { class: "year", text: book.year }),
        $("<td>", { class: "genre", text: book.genre }),
        $("<td>", { class: "rating", text: ratingText }),
        $("<td>").append(
            $("<button>", {
                class: "take",
                type: "button",
                text: book.available ? "Взять" : "Выдана",
                prop: { disabled: !book.available }
            })
        )
    );
    return $tr;
}

function renderCatalog(list) {
    let $tbody = $("#books tbody");
    $tbody.empty(); // Очищаем
    list.forEach(book => {
        $tbody.append(createRow(book));
    });
}

function refresh() {
    let list = library.find(state);
    renderCatalog(list);
}

// 6.1

// Сортировка (делегирование на thead)
$("#books thead").on("click", "th[data-sort]", function() {
    let key = $(this).data("sort");
    if (state.sortKey === key) {
        state.sortDir *= -1;
    } else {
        state.sortKey = key;
        state.sortDir = 1;
    }
    refresh();
});

// Кнопка "Взять"
$("#books tbody").on("click", ".take", function() {
    let bookId = Number($(this).closest("tr").data("id"));
    try {
        library.takeBook(bookId);
        alert("Книга успешно взята!");
        refresh();
        renderHistory();
    } catch (error) {
        alert(error.message);
    }
});

//Авторизация
function renderAuth() {
    let $auth = $("#auth");
    let $form = $("#login");

    if (library.currentUser) {
        $auth.html(`Здравствуйте, ${library.currentUser.name}! <button id="logout-btn">Выйти</button>`);
        $form.addClass("hidden");
        
        // Делегирование на кнопку выхода
        $auth.off("click", "#logout-btn").on("click", "#logout-btn", function() {
            library.logout();
            renderAuth();
            renderHistory();
        });
    } else {
        $auth.html(`Гость. <button id="login-btn">Войти</button>`);
        $form.addClass("hidden");
        
        $auth.off("click", "#login-btn").on("click", "#login-btn", function() {
            $form.toggleClass("hidden");
        });
    }
}

$("#login-form").on("submit", function(e) {
    e.preventDefault();
    let $form = $(this);
    let login = $form.find("[name=login]").val().trim();
    let pass = $form.find("[name=password]").val().trim();
    let $error = $("#login-error");

    try {
        library.login(login, pass);
        $error.text("").addClass("hidden");
        $form[0].reset(); // Нативный сброс
        $form.addClass("hidden");
        renderAuth();
        renderHistory();
    } catch (err) {
        $error.text(err.message).removeClass("hidden");
    }
});

//Добавление книги
$("#add-form").on("submit", function(e) {
    e.preventDefault();
    let $form = $(this);
    let formData = Object.fromEntries(new FormData(this)); // Собираем данные
    let $error = $("#add-error");

    try {
        library.addBook(formData);
        $error.text("").addClass("hidden");
        $form[0].reset();
        refresh();
    } catch (err) {
        $error.text(err.message).removeClass("hidden");
    }
});

//История и возврат
function renderHistory() {
    let $myBlock = $("#my");
    $("#history-container").remove();

    if (!library.currentUser) {
        $("#my-list").empty();
        return;
    }

    let active = library.getActiveLoans(library.currentUser.id);
    let $myList = $("#my-list");
    $myList.empty();
    
    active.forEach(loan => {
        let book = library.books.find(b => b.id === loan.bookId);
        let $li = $("<li>", { text: `${book.title} — взята ${loan.takenAt} ` });
        $li.append($("<button>", { class: "return-btn", "data-loan-id": loan.id, text: "Вернуть" }));
        $myList.append($li);
    });

    let historyLoans = library.getHistory(library.currentUser.id);
    if (historyLoans.length > 0) {
        let $container = $("<div>", { id: "history-container" });
        $container.append("<h3>История</h3><ul id='history'></ul>");
        $myBlock.append($container);

        let $historyUl = $container.find("#history");
        historyLoans.forEach(loan => {
            let book = library.books.find(b => b.id === loan.bookId);
            let ratingStars = loan.rating ? "★".repeat(loan.rating) : "Без оценки";
            let $li = $("<li>", { text: `${book.title} — ${ratingStars} ` });
            
            let $select = $("<select>", { class: "rate-select", "data-loan-id": loan.id });
            $select.append('<option value="">Оценить</option>');
            for (let i = 1; i <= 5; i++) {
                $select.append($("<option>", { value: i, text: i }));
            }
            $li.append($select);
            $historyUl.append($li);
        });
    }
}

// Делегирование кнопок "Вернуть"
$("#my").on("click", ".return-btn", function() {
    let loanId = Number($(this).data("loan-id"));
    try {
        library.returnBook(loanId);
        renderHistory();
        refresh();
    } catch (err) {
        alert(err.message);
    }
});

// Делегирование выбора оценки
$("#my").on("change", ".rate-select", function() {
    let loanId = Number($(this).data("loan-id"));
    let rating = Number($(this).val());
    if (!rating) return;
    try {
        library.rateLoan(loanId, rating);
        renderHistory();
    } catch (err) {
        alert(err.message);
    }
});

//Инициализация
$(document).ready(function() {
    // Аналог DOMContentLoaded в jQuery
    async function init() {
        try {
            await library.load(); 
            renderAuth();
            refresh();
            renderHistory();
        } catch (error) {
            $("body").prepend(`<p style="color:red; font-weight:bold;">Не удалось загрузить данные: ${error.message}</p>`);
        }
    }
    init();
});
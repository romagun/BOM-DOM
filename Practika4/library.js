
class Library {
    constructor(data) {
        this.books = data.books;
        this.users = data.users;
        this.loans = data.loans;
        this.currentUser = null; // По умолчанию никто не вошел
    }


    find({ query, genre, sortKey, sortDir } = {}) {
        query = query || "";
        genre = genre || "";
        sortDir = sortDir || 1;

        let result = this.books.filter(book => {
            let qMatch = book.title.toLowerCase().includes(query.toLowerCase()) || 
                         book.author.toLowerCase().includes(query.toLowerCase());
            let gMatch = genre === "" || book.genre === genre;
            return qMatch && gMatch;
        });

        if (sortKey) {
            result = [...result].sort((a, b) => {
                let valA = a[sortKey];
                let valB = b[sortKey];
                if (typeof valA === 'string') {
                    return valA.localeCompare(valB, "ru") * sortDir;
                } else {
                    return (valA - valB) * sortDir;
                }
            });
        }
        return result;
    }

    takeBook(bookId) {
        if (!this.currentUser) {
            throw new Error("Войдите, чтобы взять книгу");
        }
        let book = this.books.find(b => b.id === bookId);
        if (!book) throw new Error("Книга не найдена");
        if (!book.available) throw new Error("Книга уже выдана");

        let maxId = 0;
        if (this.loans.length > 0) {
            maxId = Math.max(...this.loans.map(l => l.id));
        }
        let today = new Date().toISOString().slice(0, 10);
        
        this.loans.push({
            id: maxId + 1,
            userId: this.currentUser.id,
            bookId: book.id,
            takenAt: today,
            returnedAt: null,
            rating: null
        });
        book.available = false;
    }

    getActiveLoans(userId) {
        return this.loans.filter(loan => loan.userId === userId && loan.returnedAt === null);
    }


    // 4.3. Вход и выход
    login(login, password) {
        let user = this.users.find(u => u.login === login && u.password === password);
        if (!user) {
            throw new Error("Неверный логин или пароль");
        }
        this.currentUser = user;
    }

    logout() {
        this.currentUser = null;
    }

    // 4.4. Добавление книги
    addBook(data) {
        // Проверки
        if (!data.title || data.title.length < 2) {
            throw new Error("Название должно быть не короче 2 символов");
        }
        if (!data.author || data.author.trim() === "") {
            throw new Error("Автор не может быть пустым");
        }
        let year = Number(data.year);
        if (!Number.isInteger(year) || year < 1450 || year > 2026) {
            throw new Error("Год должен быть целым числом от 1450 до 2026");
        }
        let genres = ["Роман", "Фантастика", "Повесть"];
        if (!genres.includes(data.genre)) {
            throw new Error("Неверный жанр");
        }

        // Создаем книгу
        let maxId = 0;
        if (this.books.length > 0) {
            maxId = Math.max(...this.books.map(b => b.id));
        }

        let newBook = {
            id: maxId + 1,
            title: data.title,
            author: data.author,
            year: year,
            genre: data.genre,
            available: data.available === "on" || data.available === true, // чекбокс
            rating: 0 // или можно оставить null, если нет рейтинга
        };
        this.books.push(newBook);
        return newBook;
    }

    // 4.5. История, возврат, оценка
    getHistory(userId) {
        // Возвращаем выдачи, где книга уже возвращена
        return this.loans.filter(loan => loan.userId === userId && loan.returnedAt !== null);
    }

    returnBook(loanId) {
        let loan = this.loans.find(l => l.id === loanId);
        if (!loan) throw new Error("Выдача не найдена");
        if (loan.returnedAt !== null) throw new Error("Книга уже возвращена");

        // Ставим дату возврата
        let today = new Date().toISOString().slice(0, 10);
        loan.returnedAt = today;

        // Делаем книгу доступной
        let book = this.books.find(b => b.id === loan.bookId);
        if (book) {
            book.available = true;
        }
    }

    rateLoan(loanId, rating) {
        let loan = this.loans.find(l => l.id === loanId);
        if (!loan) throw new Error("Выдача не найдена");
        if (loan.returnedAt === null) throw new Error("Нельзя оценить невозвращенную книгу");
        if (rating < 1 || rating > 5) throw new Error("Оценка должна быть от 1 до 5");
        
        loan.rating = rating;
    }
}

// Создаем экземпляр
const library = new Library({ books, users, loans });
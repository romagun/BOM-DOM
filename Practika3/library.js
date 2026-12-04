
class Library {
    constructor(data) {
        this.books = data.books;
        this.users = data.users;
        this.loans = data.loans;
        this.currentUser = null;
    }

    // 3.3. Метод поиска и сортировки
    find({ query, genre, sortKey, sortDir } = {}) {
        // Если аргументы не переданы, ставим значения по умолчанию
        query = query || "";
        genre = genre || "";
        sortDir = sortDir || 1;

        // 1. Фильтруем
        let result = this.books.filter(book => {
            let qMatch = book.title.toLowerCase().includes(query.toLowerCase()) || 
                         book.author.toLowerCase().includes(query.toLowerCase());
            let gMatch = genre === "" || book.genre === genre;
            return qMatch && gMatch;
        });

        // 2. Сортируем
        if (sortKey) {
            //  копия массива, чтобы не менять this.books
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



    // 3.5. Взять книгу
    takeBook(bookId) {
        if (!this.currentUser) {
            throw new Error("Войдите, чтобы взять книгу");
        }

        let book = this.books.find(b => b.id === bookId);
        if (!book) {
            throw new Error("Книга не найдена");
        }
        if (!book.available) {
            throw new Error("Книга уже выдана");
        }

        // Создаем новую выдачу
        let maxId = 0;
        if (this.loans.length > 0) {
            maxId = Math.max(...this.loans.map(l => l.id));
        }
        
        let today = new Date().toISOString().slice(0, 10);
        
        let newLoan = {
            id: maxId + 1,
            userId: this.currentUser.id,
            bookId: book.id,
            takenAt: today,
            returnedAt: null,
            rating: null
        };
        this.loans.push(newLoan);
        
        book.available = false;
    }

    // 3.5. Получить активные выдачи
    getActiveLoans(userId) {
        return this.loans.filter(loan => loan.userId === userId && loan.returnedAt === null);
    }
}

// Создаем экземпляр (предполагается, что data.js подключен и там есть books, users, loans)
const library = new Library({ books, users, loans });
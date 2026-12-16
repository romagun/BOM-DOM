class Library {
    constructor(data = {}) {
        this.books = data.books || [];
        this.users = data.users || [];
        this.loans = data.loans || [];
        this.currentUser = null;
    }

    async load() {
        try {
            let savedData = localStorage.getItem("library");
            if (savedData) {
                let data = JSON.parse(savedData);
                this.books = data.books;
                this.users = data.users;
                this.loans = data.loans;
                if (data.currentUserId) {
                    this.currentUser = this.users.find(u => u.id === data.currentUserId);
                }
            } else {
                //$.getJSON вместо fetch
                const data = await $.getJSON('seed.json');
                this.books = data.books;
                this.users = data.users;
                this.loans = data.loans;
                this.save();
            }
        } catch (error) {
            throw error;
        }
    }

    save() {
        let dataToSave = {
            books: this.books,
            users: this.users,
            loans: this.loans,
            currentUserId: this.currentUser ? this.currentUser.id : null
        };
        localStorage.setItem("library", JSON.stringify(dataToSave));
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

    login(login, password) {
        let user = this.users.find(u => u.login === login && u.password === password);
        if (!user) throw new Error("Неверный логин или пароль");
        this.currentUser = user;
        this.save();
    }

    logout() {
        this.currentUser = null;
        this.save();
    }

    takeBook(bookId) {
        if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу");
        let book = this.books.find(b => b.id === bookId);
        if (!book) throw new Error("Книга не найдена");
        if (!book.available) throw new Error("Книга уже выдана");

        let maxId = this.loans.length > 0 ? Math.max(...this.loans.map(l => l.id)) : 0;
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
        this.save();
    }

    addBook(data) {
        if (!data.title || data.title.length < 2) throw new Error("Название слишком короткое");
        if (!data.author || data.author.trim() === "") throw new Error("Автор не может быть пустым");
        let year = Number(data.year);
        if (!Number.isInteger(year) || year < 1450 || year > 2026) throw new Error("Неверный год");

        let maxId = this.books.length > 0 ? Math.max(...this.books.map(b => b.id)) : 0;
        this.books.push({
            id: maxId + 1,
            title: data.title,
            author: data.author,
            year: year,
            genre: data.genre,
            available: data.available === "on",
            rating: 0
        });
        this.save();
    }

    returnBook(loanId) {
        let loan = this.loans.find(l => l.id === loanId);
        if (!loan) throw new Error("Выдача не найдена");
        loan.returnedAt = new Date().toISOString().slice(0, 10);
        
        let book = this.books.find(b => b.id === loan.bookId);
        if (book) book.available = true;
        this.save();
    }

    rateLoan(loanId, rating) {
        let loan = this.loans.find(l => l.id === loanId);
        if (!loan) throw new Error("Выдача не найдена");
        loan.rating = rating;
        this.save();
    }

    getActiveLoans(userId) {
        return this.loans.filter(l => l.userId === userId && l.returnedAt === null);
    }

    getHistory(userId) {
        return this.loans.filter(l => l.userId === userId && l.returnedAt !== null);
    }
}

const library = new Library();
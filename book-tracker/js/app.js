let appState = {
    currentUser: null,
    books: [],
    quotesArray: [],
    currentQuoteIndex: 0,
    autoSlideInterval: null
};

const STATUS_MAP = {
    want: {
        text: 'Хочу прочитать',
        class: 'status-want'
    },
    reading: {
        text: 'Читаю',
        class: 'status-reading'
    },
    read: {
        text: 'Прочитал',
        class: 'status-read'
    }
};

let dropdownHandlerInitialized = false;

// ===== АВТОРИЗАЦИЯ =====

async function checkAuth() {
    try {
        const response = await fetch('api/check_auth.php');
        const data = await response.json();
        if (data.success) {
            appState.currentUser = data.user;
            await refreshApp();
        } else {
            renderLoginForm();
        }
    } catch {
        renderLoginForm();
    }
}

async function authRequest(endpoint, login, password) {
    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ login, password })
        });
        const data = await response.json();
        if (data.success) {
            appState.currentUser = data.user;
            await refreshApp();
        } else {
            alert(data.error);
        }
    } catch {
        alert('Ошибка соединения');
    }
}

function doLogin(loginVal, passwordVal) {
    return authRequest('api/login.php', loginVal, passwordVal);
}

function doRegister(loginVal, passwordVal) {
    return authRequest('api/register.php', loginVal, passwordVal);
}

async function logout() {
    await fetch('api/logout.php', { method: 'POST' });
    appState.currentUser = null;
    if (appState.autoSlideInterval) {
        clearInterval(appState.autoSlideInterval);
        appState.autoSlideInterval = null;
    }
    renderLoginForm();
}

// ===== ЗАГРУЗКА ДАННЫХ =====

async function loadBooks() {
    try {
        const response = await fetch('api/get_books.php');
        const data = await response.json();
        if (data.success) {
            appState.books = data.books;
        } else if (data.error === 'Не авторизован') {
            renderLoginForm();
        }
    } catch {
        appState.books = [];
    }
}

async function loadQuotes() {
    try {
        const response = await fetch('api/get_quote.php');
        const data = await response.json();
        if (data.success) {
            appState.quotesArray = data.quotes;
            appState.currentQuoteIndex = 0;
        }
    } catch {
        appState.quotesArray = [{ text: 'Не удалось загрузить цитаты', source: 'Ошибка' }];
    }
}

async function refreshApp() {
    await loadBooks();
    await loadQuotes();
    renderApp();
}

// ===== CRUD ОПЕРАЦИИ =====

async function addBook(bookData) {
    try {
        const response = await fetch('api/add_book.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookData)
        });
        const data = await response.json();
        if (data.success) {
            await refreshApp();
            return true;
        } else {
            alert(data.error || 'Ошибка при добавлении книги');
            return false;
        }
    } catch {
        alert('Ошибка соединения');
        return false;
    }
}

async function editBook(bookData) {
    try {
        const response = await fetch('api/edit_book.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookData)
        });
        const data = await response.json();
        if (data.success) {
            await refreshApp();
            return true;
        } else {
            alert(data.error || 'Ошибка при редактировании книги');
            return false;
        }
    } catch {
        alert('Ошибка соединения');
        return false;
    }
}

async function deleteBook(id) {
    try {
        const response = await fetch('api/delete_book.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const data = await response.json();
        if (data.success) {
            await refreshApp();
            return true;
        } else {
            alert('Ошибка при удалении книги');
            return false;
        }
    } catch {
        alert('Ошибка соединения');
        return false;
    }
}

async function updateStatus(id, status) {
    try {
        const response = await fetch('api/update_status.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, status })
        });
        const data = await response.json();
        if (data.success) {
            await loadBooks();
            renderApp();
        } else {
            alert(data.error || 'Ошибка обновления статуса');
        }
    } catch {
        alert('Ошибка соединения');
    }
}

// ===== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ =====

function renderStars(rating) {
    if (!rating) return '<span style="color:#CBD5E1;">☆☆☆☆☆</span>';
    const fullStars = '★'.repeat(rating);
    const emptyStars = '☆'.repeat(5 - rating);
    return `<span style="color:#F59E0B;">${fullStars}</span><span style="color:#CBD5E1;">${emptyStars}</span>`;
}

function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ===== КАРУСЕЛЬ =====

function renderCarousel(container) {
    if (!container || appState.quotesArray.length === 0) return;
    const quote = appState.quotesArray[appState.currentQuoteIndex];
    container.innerHTML = `
        <div class="carousel-slide">
            <div class="quote-slide-text">${escapeHtml(quote.text)}</div>
            <div class="quote-slide-source">
                — ${escapeHtml(quote.source)}
                ${quote.user && quote.user !== 'Система' ? `<span style="color:#94A3B8; font-size:0.7rem;"> (читатель: ${escapeHtml(quote.user)})</span>` : ''}
            </div>
        </div>
    `;
    
    const dotsContainer = document.querySelector('.carousel-dots');
    if (dotsContainer && appState.quotesArray.length > 1) {
        dotsContainer.innerHTML = appState.quotesArray.map((_, idx) => 
            `<div class="dot ${idx === appState.currentQuoteIndex ? 'active' : ''}" data-index="${idx}"></div>`
        ).join('');
        dotsContainer.querySelectorAll('.dot').forEach(dot => {
            dot.addEventListener('click', () => {
                const idx = parseInt(dot.dataset.index);
                if (!isNaN(idx) && idx !== appState.currentQuoteIndex) {
                    appState.currentQuoteIndex = idx;
                    renderCarousel(container);
                    resetAutoSlide();
                }
            });
        });
    } else if (dotsContainer && appState.quotesArray.length <= 1) {
        dotsContainer.innerHTML = '';
    }
}

function nextQuote(carouselDiv) {
    if (appState.quotesArray.length <= 1) return;
    appState.currentQuoteIndex = (appState.currentQuoteIndex + 1) % appState.quotesArray.length;
    renderCarousel(carouselDiv);
}

function prevQuote(carouselDiv) {
    if (appState.quotesArray.length <= 1) return;
    appState.currentQuoteIndex = (appState.currentQuoteIndex - 1 + appState.quotesArray.length) % appState.quotesArray.length;
    renderCarousel(carouselDiv);
}

function startAutoSlide(carouselDiv, intervalSec = 6) {
    if (appState.autoSlideInterval) clearInterval(appState.autoSlideInterval);
    if (appState.quotesArray.length <= 1) return;
    appState.autoSlideInterval = setInterval(() => {
        nextQuote(carouselDiv);
    }, intervalSec * 1000);
}

function resetAutoSlide() {
    if (appState.autoSlideInterval) {
        clearInterval(appState.autoSlideInterval);
        const carouselDiv = document.getElementById('quotesCarouselInner');
        if (carouselDiv && appState.quotesArray.length > 1) startAutoSlide(carouselDiv, 6);
    }
}

// ===== МОДАЛЬНОЕ ОКНО =====

function openBookModal(book = null) {
    const isEdit = !!book;
    const modalDiv = document.createElement('div');
    modalDiv.className = 'modal-mask';
    modalDiv.innerHTML = `
        <div class="modal-window">
            <h2 style="margin-bottom:20px;">${isEdit ? "Редактировать книгу" : "Добавить книгу"}</h2>
            <div class="form-row">
                <label>Название *</label>
                <input id="modalTitle" value="${book ? escapeHtml(book.title) : ''}" placeholder="Введите название">
            </div>
            <div class="form-row">
                <label>Автор *</label>
                <input id="modalAuthor" value="${book ? escapeHtml(book.author) : ''}" placeholder="Введите автора">
            </div>
            <div class="form-row">
                <label>Жанр</label>
                <input id="modalGenre" value="${book ? escapeHtml(book.genre) : ''}" placeholder="Например: Фэнтези">
            </div>
            <div class="form-row">
                <label>Год издания</label>
                <input id="modalYear" type="number" value="${book ? book.year : ''}" placeholder="2024">
            </div>
            <div class="form-row">
                <label>Обложка (URL)</label>
                <input id="modalCover" value="${book ? escapeHtml(book.cover) : ''}" placeholder="https://example.com/cover.jpg">
            </div>
            <div class="form-row">
                <label>Статус</label>
                <div class="modal-status-dropdown" id="modalStatusDropdown">
                    <button type="button" class="modal-status-trigger" id="modalStatusTrigger">
                        ${
                            book?.status === 'reading'
                                ? 'Читаю'
                                : book?.status === 'read'
                                    ? 'Прочитал'
                                    : 'Хочу прочитать'
                        }
                    </button>
                    <div class="modal-status-menu">
                        <div class="modal-status-option" data-value="want">Хочу прочитать</div>
                        <div class="modal-status-option" data-value="reading">Читаю</div>
                        <div class="modal-status-option" data-value="read">Прочитал</div>
                    </div>
                    <input type="hidden" id="modalStatus" value="${book?.status || 'want'}">
                </div>
            </div>
            <div class="form-row">
                <label>Оценка (1-5)</label>
                <input id="modalRating" type="number" min="1" max="5" value="${book?.rating || ''}" placeholder="1-5">
            </div>
            <div class="form-row">
                <label>Отзыв</label>
                <textarea id="modalReview" rows="3" placeholder="Поделитесь впечатлениями о книге...">${book?.review ? escapeHtml(book.review) : ''}</textarea>
            </div>
            <div class="modal-buttons">
                <button class="btn btn-secondary btn-sm" id="cancelModalBtn">Отмена</button>
                <button class="btn btn-primary btn-sm" id="saveModalBtn">${isEdit ? "Сохранить" : "Добавить"}</button>
            </div>
        </div>
    `;
    document.body.appendChild(modalDiv);
    
    const modalTrigger = modalDiv.querySelector('#modalStatusTrigger');
    const modalMenu = modalDiv.querySelector('.modal-status-menu');
    const modalStatusInput = modalDiv.querySelector('#modalStatus');

    modalTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        modalMenu.classList.toggle('active');
    });

    modalMenu.querySelectorAll('.modal-status-option').forEach(option => {
        option.addEventListener('click', () => {
            modalStatusInput.value = option.dataset.value;
            modalTrigger.textContent = option.textContent.trim();
            modalMenu.classList.remove('active');
        });
    });

    modalMenu.addEventListener('click', e => e.stopPropagation());
    modalDiv.addEventListener('click', () => modalMenu.classList.remove('active'));

    const closeModal = () => modalDiv.remove();
    document.getElementById('cancelModalBtn').onclick = closeModal;
    document.getElementById('saveModalBtn').onclick = async () => {
        const title = document.getElementById('modalTitle').value.trim();
        const author = document.getElementById('modalAuthor').value.trim();
        if (!title || !author) { 
            alert("Пожалуйста, заполните название и автора"); 
            return; 
        }
        
        const bookData = {
            title, author,
            genre: document.getElementById('modalGenre').value.trim() || "Без жанра",
            year: parseInt(document.getElementById('modalYear').value) || new Date().getFullYear(),
            cover: document.getElementById('modalCover').value.trim(),
            status: document.getElementById('modalStatus').value,
            rating: parseInt(document.getElementById('modalRating').value) || 0,
            review: document.getElementById('modalReview').value.trim()
        };
        
        let success;
        if (isEdit) {
            bookData.id = book.id;
            success = await editBook(bookData);
        } else {
            success = await addBook(bookData);
        }
        if (success) closeModal();
    };
}

// ===== ФОРМА ВХОДА =====

function renderLoginForm() {
    const root = document.getElementById('appRoot');
    root.innerHTML = `
        <div style="max-width:420px; margin:12vh auto; background:white; border-radius:48px; padding:36px; box-shadow:0 20px 35px rgba(0,0,0,0.05);">
            <h2 style="text-align:center; margin-bottom:8px;">Книжный шкаф</h2>
            <p style="text-align:center; margin-bottom:28px; color:#64748B;">Войдите или зарегистрируйтесь</p>
            <form id="loginForm" onsubmit="return false;">
                <div class="form-row">
                    <label>Логин</label>
                    <input type="text" id="loginInput" placeholder="Ваше имя" autocomplete="username">
                </div>
                <div class="form-row">
                    <label>Пароль</label>
                    <input type="password" id="passInput" placeholder="Пароль" autocomplete="current-password">
                </div>
                <div style="display:flex; gap:12px; margin-top:20px;">
                    <button type="button" class="btn btn-primary" id="loginBtn" style="flex:1;">Войти</button>
                    <button type="button" class="btn btn-secondary" id="registerBtn" style="flex:1;">Регистрация</button>
                </div>
            </form>
        </div>
    `;
    
    document.getElementById('loginBtn')?.addEventListener('click', () => {
        const loginVal = document.getElementById('loginInput').value.trim();
        const passwordVal = document.getElementById('passInput').value;
        if (loginVal && passwordVal) doLogin(loginVal, passwordVal);
        else alert("Введите логин и пароль");
    });
    
    document.getElementById('registerBtn')?.addEventListener('click', () => {
        const loginVal = document.getElementById('loginInput').value.trim();
        const passwordVal = document.getElementById('passInput').value;
        if (loginVal && passwordVal) doRegister(loginVal, passwordVal);
        else alert("Введите логин и пароль");
    });
    
    const form = document.getElementById('loginForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const loginVal = document.getElementById('loginInput').value.trim();
            const passwordVal = document.getElementById('passInput').value;
            if (loginVal && passwordVal) doLogin(loginVal, passwordVal);
            else alert("Введите логин и пароль");
        });
    }
    
    document.querySelectorAll('#loginInput, #passInput').forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const loginVal = document.getElementById('loginInput').value.trim();
                const passwordVal = document.getElementById('passInput').value;
                if (loginVal && passwordVal) doLogin(loginVal, passwordVal);
                else alert("Введите логин и пароль");
            }
        });
    });
}

// ===== ОТРИСОВКА ГЛАВНОГО ПРИЛОЖЕНИЯ =====

function renderApp() {
    const root = document.getElementById('appRoot');
    
    const booksHtml = appState.books.length === 0 ? 
        `<div class="empty-shelf">Пока нет книг. Нажмите кнопку «Добавить книгу» или плавающую кнопку</div>` :
        `<div class="books-grid">${appState.books.map(book => {
            const status = STATUS_MAP[book.status] || STATUS_MAP.want;
            const statusClass = status.class;
            const statusText = status.text;

            const shortReview = book.review?.length > 80 ? book.review.slice(0, 80) + '…' : (book.review || '');            
            const hasCover = book.cover && book.cover.trim() !== '';
            
            return `
                <div class="book-card">
                    <div class="cover-area" style="${hasCover ? `background-image: url('${escapeHtml(book.cover)}'); background-size: cover; background-position: center;` : ''}">
                        ${!hasCover ? '<div class="cover-placeholder"></div>' : ''}
                        <div class="status-badge ${statusClass}">${statusText}</div>
                    </div>
                    <div class="book-info-bottom">
                        <div class="book-title">${escapeHtml(book.title)}</div>
                        <div class="book-author">${escapeHtml(book.author)}</div>
                        ${appState.currentUser && appState.currentUser.role === 'admin' ? `<div class="book-owner">${escapeHtml(book.user_login)}</div>` : ''}
                        <div class="book-meta">
                            <span>${escapeHtml(book.genre)}</span>
                            <span>${book.year}</span>
                            <span class="rating-stars">${renderStars(book.rating)}</span>
                        </div>
                        ${shortReview ? `<div class="review-mini">${escapeHtml(shortReview)}</div>` : ''}
                        <div class="card-actions">
                            <div class="status-dropdown" data-id="${book.id}">
                                <button type="button" class="status-dropdown-trigger">
                                    ${
                                        book.status === 'want'
                                            ? 'Хочу прочитать'
                                            : book.status === 'reading'
                                                ? 'Читаю'
                                                : 'Прочитал'
                                    }
                                </button>
                                <div class="status-dropdown-menu">
                                    <div class="status-option" data-value="want">Хочу прочитать</div>
                                    <div class="status-option" data-value="reading">Читаю</div>
                                    <div class="status-option" data-value="read">Прочитал</div>
                                </div>
                            </div>
                            <div class="action-btns">
                                <button class="edit-book-btn edit-btn" data-id="${book.id}">Редактировать</button>
                                <button class="delete-book-btn delete-btn" data-id="${book.id}">Удалить</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('')}</div>`;
    
    const fullHtml = `
        <div class="app-container">
            <div class="top-bar">
                <div class="logo-area">
                    <h1>Книжный шкаф</h1>
                    <p>
                        ${escapeHtml(appState.currentUser.login)}
                        ${appState.currentUser && appState.currentUser.role === 'admin' ? 'Админ' : ''}
                        · ваша читательская коллекция
                    </p>
                </div>
                <div class="user-badge">
                    <span>
                        ${escapeHtml(appState.currentUser.login)}
                        ${appState.currentUser && appState.currentUser.role === 'admin' ? 'Админ' : ''}
                    </span>
                    <button class="btn btn-logout btn-sm" id="logoutBtn">Выйти</button>
                </div>
            </div>
            <div class="quotes-carousel">
                <div class="carousel-header">
                    <span>Цитаты читателя</span>
                </div>
                <div id="quotesCarouselInner"></div>
                <div class="carousel-controls">
                    <div class="carousel-nav">
                        <button class="nav-btn" id="carouselPrev">←</button>
                        <button class="nav-btn" id="carouselNext">→</button>
                    </div>
                    <div class="carousel-dots"></div>
                </div>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:8px;">
                <h2>Мои книги</h2>
                <button class="btn btn-success btn-sm" id="topAddBookBtn">+ Добавить книгу</button>
            </div>
            ${booksHtml}
            <button class="fab-button" id="fabAddBtn">+</button>
        </div>
    `;
    root.innerHTML = fullHtml;
    
    const carouselInner = document.getElementById('quotesCarouselInner');
    if (carouselInner) {
        renderCarousel(carouselInner);
        const prevBtn = document.getElementById('carouselPrev');
        const nextBtn = document.getElementById('carouselNext');
        if (prevBtn) prevBtn.addEventListener('click', () => { 
            prevQuote(carouselInner); 
            resetAutoSlide(); 
        });
        if (nextBtn) nextBtn.addEventListener('click', () => { 
            nextQuote(carouselInner); 
            resetAutoSlide(); 
        });
        if (appState.quotesArray.length > 1) startAutoSlide(carouselInner, 6);
    }
    
    document.getElementById('logoutBtn')?.addEventListener('click', logout);
    document.getElementById('topAddBookBtn')?.addEventListener('click', () => openBookModal());
    document.getElementById('fabAddBtn')?.addEventListener('click', () => openBookModal());
    
    document.querySelectorAll('.status-dropdown').forEach(dropdown => {
        const trigger = dropdown.querySelector('.status-dropdown-trigger');
        const menu = dropdown.querySelector('.status-dropdown-menu');
        const bookId = dropdown.dataset.id;

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.status-dropdown-menu.active').forEach(openMenu => {
                if (openMenu !== menu) openMenu.classList.remove('active');
            });
            menu.classList.toggle('active');
        });

        menu.querySelectorAll('.status-option').forEach(option => {
            option.addEventListener('click', async () => {
                const status = option.dataset.value;
                trigger.textContent = option.textContent;
                menu.classList.remove('active');
                await updateStatus(bookId, status);
            });
        });
    });

    if (!dropdownHandlerInitialized) {
        document.addEventListener('click', () => {
            document.querySelectorAll('.status-dropdown-menu.active').forEach(menu => {
                menu.classList.remove('active');
            });
        });
        dropdownHandlerInitialized = true;
    }
    
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id; 
            const found = appState.books.find(b => b.id == id);
            if (found) openBookModal(found); 
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (confirm("Удалить книгу из коллекции?")) { 
                const id = btn.dataset.id; 
                deleteBook(id); 
            } 
        });
    });
}

// ===== ЗАПУСК =====

checkAuth();
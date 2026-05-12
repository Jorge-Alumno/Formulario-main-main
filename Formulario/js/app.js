// JavaScript del proyecto: validación, carrusel dinámico y almacenamiento simulado.
(function () {
    const SELECTORS = {
        registroForm: '#registroForm',
        loginForm: '#loginForm',
        contactForm: '#contactForm',
        messageContainer: '#messageContainer',
        userPanel: '#userPanel',
        saludo: '#saludo',
        carouselSection: '#carouselSection',
        carousel: '#carousel',
    };

    const STORAGE_KEYS = {
        users: 'usuarios',
        contacts: 'mensajes',
        session: 'sessionUser',
    };

    const carouselItems = [
        {
            src: '../../Images/mad-max.jpeg',
            alt: 'Promoción película Mad Max',
            fallback: 'https://picsum.photos/seed/1/1200/675',
        },
        {
            src: '../../Images/pirata.jpeg',
            alt: 'Promoción película Pirata',
            fallback: 'https://picsum.photos/seed/2/1200/675',
        },
        {
            src: '../../Images/toy.jpeg',
            alt: 'Promoción película Toy Story',
            fallback: 'https://picsum.photos/seed/3/1200/675',
        },
    ];

    const state = {
        currentSlide: 0,
        intervalId: null,
        autoRotateMs: 6000,
        initialized: false,
        messageTimeout: null,
    };

    const refs = {
        registroForm: document.querySelector(SELECTORS.registroForm),
        loginForm: document.querySelector(SELECTORS.loginForm),
        contactForm: document.querySelector(SELECTORS.contactForm),
        messageContainer: document.querySelector(SELECTORS.messageContainer),
        userPanel: document.querySelector(SELECTORS.userPanel),
        saludo: document.querySelector(SELECTORS.saludo),
        carouselSection: document.querySelector(SELECTORS.carouselSection),
        carousel: document.querySelector(SELECTORS.carousel),
    };

    function getStorage(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(key)) || fallback;
        } catch (error) {
            return fallback;
        }
    }

    function setStorage(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function getUsers() {
        return getStorage(STORAGE_KEYS.users, []);
    }

    function saveUsers(users) {
        setStorage(STORAGE_KEYS.users, users);
    }

    function getContacts() {
        return getStorage(STORAGE_KEYS.contacts, []);
    }

    function saveContacts(messages) {
        setStorage(STORAGE_KEYS.contacts, messages);
    }

    function showMessage(text, type = 'info') {
        if (!refs.messageContainer) return;
        refs.messageContainer.textContent = text;
        refs.messageContainer.className = `page-message ${type}`;
        refs.messageContainer.classList.remove('hidden');
        window.clearTimeout(state.messageTimeout);
        state.messageTimeout = window.setTimeout(() => {
            refs.messageContainer.classList.add('hidden');
        }, 5500);
    }

    function isValidEmail(email) {
        return /^\S+@\S+\.\S+$/.test((email || '').trim());
    }

    function isStrongPassword(password) {
        const rules = [/.{8,}/, /[A-Z]/, /[a-z]/, /[0-9]/, /[^A-Za-z0-9]/];
        return rules.every((rule) => rule.test(password || ''));
    }

    function validateRegistration(data) {
        const errors = [];
        if (!data.nombre?.trim()) errors.push('Nombre es obligatorio.');
        if (!data.correo?.trim()) errors.push('Correo obligatorio.');
        else if (!isValidEmail(data.correo)) errors.push('Correo inválido.');
        if (!data.direccion?.trim()) errors.push('Dirección es obligatoria.');
        if (!data.password?.trim()) errors.push('Contraseña obligatoria.');
        else if (!isStrongPassword(data.password)) {
            errors.push('La contraseña debe tener al menos 8 caracteres, mayúscula, minúscula, número y un símbolo.');
        }
        return errors;
    }

    function validateLogin(data) {
        const errors = [];
        if (!data.correoLogin?.trim()) errors.push('Correo de inicio de sesión es obligatorio.');
        else if (!isValidEmail(data.correoLogin)) errors.push('Correo de inicio de sesión inválido.');
        if (!data.passwordLogin?.trim()) errors.push('Contraseña de inicio de sesión es obligatoria.');
        return errors;
    }

    function validateContact(data) {
        const errors = [];
        if (!data.contactName?.trim()) errors.push('Tu nombre es obligatorio.');
        if (!data.contactEmail?.trim()) errors.push('Tu correo es obligatorio.');
        else if (!isValidEmail(data.contactEmail)) errors.push('Correo de contacto inválido.');
        if (!data.contactSubject?.trim()) errors.push('Asunto es obligatorio.');
        if (!data.contactMessage?.trim()) errors.push('El mensaje no puede estar vacío.');
        return errors;
    }

    function getFormData(form) {
        return Object.fromEntries(new FormData(form).entries());
    }

    function registerUser(data) {
        const users = getUsers();
        const exists = users.some((user) => user.correo === data.correo.trim());
        if (exists) {
            return { ok: false, msg: 'Ya existe un usuario registrado con ese correo.' };
        }
        users.push({
            nombre: data.nombre.trim(),
            correo: data.correo.trim(),
            direccion: data.direccion.trim(),
            password: data.password,
            createdAt: new Date().toISOString(),
        });
        saveUsers(users);
        return { ok: true };
    }

    function loginUser(correo, password) {
        const users = getUsers();
        const user = users.find((item) => item.correo === correo && item.password === password);
        if (!user) {
            return { ok: false, msg: 'Correo o contraseña incorrectos.' };
        }
        localStorage.setItem(STORAGE_KEYS.session, user.correo);
        return { ok: true, user };
    }

    function saveContactMessage(data) {
        const messages = getContacts();
        messages.push({
            nombre: data.contactName.trim(),
            correo: data.contactEmail.trim(),
            asunto: data.contactSubject.trim(),
            mensaje: data.contactMessage.trim(),
            enviadoEn: new Date().toISOString(),
        });
        saveContacts(messages);
    }

    function renderCarousel() {
        if (!refs.carousel) return;
        refs.carousel.innerHTML = '';

        const slides = document.createElement('div');
        slides.className = 'slides';
        slides.style.width = `${carouselItems.length * 100}%`;

        carouselItems.forEach((item) => {
            const slide = document.createElement('article');
            slide.className = 'slide';

            const img = document.createElement('img');
            img.src = item.src;
            img.alt = item.alt;
            img.loading = 'lazy';
            img.addEventListener('error', () => {
                img.src = item.fallback;
            });

            slide.appendChild(img);
            slides.appendChild(slide);
        });

        const prevButton = document.createElement('button');
        prevButton.type = 'button';
        prevButton.className = 'nav prev';
        prevButton.setAttribute('aria-label', 'Anterior');
        prevButton.textContent = '‹';
        prevButton.addEventListener('click', showPreviousSlide);

        const nextButton = document.createElement('button');
        nextButton.type = 'button';
        nextButton.className = 'nav next';
        nextButton.setAttribute('aria-label', 'Siguiente');
        nextButton.textContent = '›';
        nextButton.addEventListener('click', showNextSlide);

        refs.carousel.appendChild(slides);
        refs.carousel.appendChild(prevButton);
        refs.carousel.appendChild(nextButton);

        refs.carouselSlides = slides;
        refs.carousel.addEventListener('mouseenter', stopAutoRotate);
        refs.carousel.addEventListener('mouseleave', startAutoRotate);
    }

    function showSlide(index) {
        if (!refs.carouselSlides) return;
        state.currentSlide = ((index % carouselItems.length) + carouselItems.length) % carouselItems.length;
        refs.carouselSlides.style.transform = `translateX(-${state.currentSlide * 100}%)`;
    }

    function showNextSlide() {
        showSlide(state.currentSlide + 1);
    }

    function showPreviousSlide() {
        showSlide(state.currentSlide - 1);
    }

    function startAutoRotate() {
        stopAutoRotate();
        state.intervalId = window.setInterval(showNextSlide, state.autoRotateMs);
    }

    function stopAutoRotate() {
        if (state.intervalId) {
            window.clearInterval(state.intervalId);
            state.intervalId = null;
        }
    }

    function initCarousel() {
        if (!refs.carousel || state.initialized) return;
        renderCarousel();
        showSlide(0);
        startAutoRotate();
        state.initialized = true;
    }

    function hideAuthCards(hidden) {
        document.querySelectorAll('.auth-card').forEach((card) => {
            card.classList.toggle('hidden', hidden);
        });
    }

    // Muestra la slide en la posición `i` (maneja wrap-around)
    function showSlide(i) {
        if (!carousel.slidesEl || carousel.count === 0) return;
        const idx = ((i % carousel.count) + carousel.count) % carousel.count; // índice positivo
        carousel.slidesEl.style.transform = 'translateX(-' + (idx * 100) + '%)';
        carousel.index = idx;
    }

    // Inicializa el carrusel: cuenta slides y conecta botones
    function initCarousel() {
        carousel.slidesEl = refs.slides || document.querySelector(SELECTORS.slides);
        if (!carousel.slidesEl) return;
        carousel.count = carousel.slidesEl.querySelectorAll('.slide').length || 0;
        carousel.index = 0;
        showSlide(0);

        if (carousel.inited) return;
        carousel.inited = true;

        const prev = refs.prevBtn || document.querySelector(SELECTORS.prevBtn);
        const next = refs.nextBtn || document.querySelector(SELECTORS.nextBtn);
        if (prev) prev.addEventListener('click', () => showSlide(carousel.index - 1));
        if (next) next.addEventListener('click', () => showSlide(carousel.index + 1));
    }

    /**
     * onSubmit: manejador del formulario de registro
     * - previene envío por defecto
     * - valida campos
     * - intenta registrar y muestra mensajes de éxito/error
     */
    function onSubmit(e) {
        e.preventDefault();
        if (!refs.form) return;

        const fd = new FormData(refs.form);
        const data = Object.fromEntries(fd.entries());
        const result = validateForm(data);

        if (!result.ok) {
            showMessage('Todos los campos son obligatorios.', 'error');
            return;
        }

        const res = registerUser(data);
        if (!res.ok) {
            showMessage(res.msg || 'Error al registrar.', 'error');
            return;
        }

        const loginResponse = loginUser(data.correo.trim(), data.password);
        refs.form.reset();

        if (loginResponse.ok) {
            updateUI();
            showMessage(`Registro correcto. Bienvenido ${loginResponse.user.nombre}.`, 'success');
            return;
        }

        showMessage('Registro correcto. Ahora puedes iniciar sesión.', 'success');
    }

    /**
     * onLoginSubmit: manejador del formulario de inicio de sesión
     * - previene envío por defecto
     * - comprueba credenciales y actualiza sesión/UI
     */
    function onLoginSubmit(e) {
        e.preventDefault();
        if (!refs.loginForm) return;
        const fd = new FormData(refs.loginForm);
        const data = Object.fromEntries(fd.entries());
        const res = loginUser(data.correoLogin, data.passwordLogin);
        if (!res.ok) {
            showMessage(res.msg, 'error');
            return;
        }
        showMessage('Inicio de sesión correcto. ¡Bienvenido ' + res.user.nombre + '!', 'success');
        refs.loginForm.reset();
        updateUI();
    }

    /**
     * init(): conecta eventos iniciales y lanza la actualización de la UI
     */
    function init() {
        if (!refs.form) return;
        refs.form.addEventListener("submit", onSubmit);
        if (refs.loginForm) refs.loginForm.addEventListener('submit', onLoginSubmit);
        if (refs.logoutBtn) refs.logoutBtn.addEventListener('click', logout);
        updateUI();
    }

    /**
     * updateUI(): muestra/oculta formularios según exista sesión
     * - si hay `sessionUser` en localStorage, oculta formularios y muestra usuario + carrusel
     * - si no hay sesión, muestra formularios y oculta la sección de usuario
     */
    function updateUI() {
        const correo = localStorage.getItem('sessionUser');
        if (correo) {
            const users = getUsers();
            const user = users.find(u => u.correo === correo);
            if (user) {
                if (refs.usuarioActual) refs.usuarioActual.style.display = '';
                if (refs.saludo) refs.saludo.textContent = 'Usuario: ' + user.nombre + ' (' + user.correo + ')';
                if (refs.loginForm) refs.loginForm.style.display = 'none';
                if (refs.form) refs.form.style.display = 'none';
                initCarousel();
                return;
            }
        }
        // No hay sesión activa: mostrar formularios
        if (refs.usuarioActual) refs.usuarioActual.style.display = 'none';
        if (refs.loginForm) refs.loginForm.style.display = '';
        if (refs.form) refs.form.style.display = '';
    }

    // Ejecuta inicialización al cargar el script
    init();
})();
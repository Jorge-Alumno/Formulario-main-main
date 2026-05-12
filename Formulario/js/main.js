// ====================================================================
// MÓDULO PRINCIPAL: Formulario Responsive con Validación y Carrusel
// ====================================================================
// Este módulo encapsula toda la lógica del formulario en un IIFE (IIFE)
// para evitar contaminación global del scope.
// Incluye: validación de formularios, gestión de sesión, carrusel dinámico.
// ====================================================================

(function () {
    // ====================================================================
    // SELECTORES CSS
    // ====================================================================
    // Mapeo centralizado de todos los selectores CSS usados en el código
    // Facilita el mantenimiento y evita errores tipográficos.
    const SELECTORS = {
        registroForm: '#registroForm',
        loginForm: '#loginForm',
        contactForm: '#contactForm',
        messageContainer: '#messageContainer',
        userPanel: '#userPanel',
        logoutBtn: '#logoutBtn',
        saludo: '#saludo',
        carouselSection: '#carouselSection',
        carousel: '#carousel',
    };

    // ====================================================================
    // CLAVES DE ALMACENAMIENTO LOCAL
    // ====================================================================
    // Define las claves usadas en localStorage para persistir datos
    const STORAGE_KEYS = {
        users: 'usuarios',
        contacts: 'mensajes',
        session: 'sessionUser',
    };

    // ====================================================================
    // DATOS DEL CARRUSEL
    // ====================================================================
    // Array de objetos con imágenes, alt text y URL de respaldo para fallback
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

    // ====================================================================
    // ESTADO DEL CARRUSEL
    // ====================================================================
    // Mantiene el estado actual: índice de slide, intervalo de auto-rotación, etc.
    const state = {
        currentSlide: 0,
        intervalId: null,
        autoRotateMs: 6000,
        initialized: false,
        messageTimeout: null,
    };

    // ====================================================================
    // REFERENCIAS AL DOM
    // ====================================================================
    // Cache de elementos del DOM para optimizar rendimiento
    // Se consultan una sola vez al cargar el script
    const refs = {
        registroForm: document.querySelector(SELECTORS.registroForm),
        loginForm: document.querySelector(SELECTORS.loginForm),
        contactForm: document.querySelector(SELECTORS.contactForm),
        messageContainer: document.querySelector(SELECTORS.messageContainer),
        userPanel: document.querySelector(SELECTORS.userPanel),
        logoutBtn: document.querySelector(SELECTORS.logoutBtn),
        saludo: document.querySelector(SELECTORS.saludo),
        carouselSection: document.querySelector(SELECTORS.carouselSection),
        carousel: document.querySelector(SELECTORS.carousel),
    };

    // ====================================================================
    // FUNCIONES DE ALMACENAMIENTO LOCAL
    // ====================================================================
    // Lectura y escritura segura en localStorage con manejo de errores

    function getStorage(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(key)) || fallback;
        } catch (error) {
            return fallback;
        }
    }

    // Escribe un valor en localStorage codificado como JSON
    function setStorage(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    // Obtiene el array de usuarios registrados desde localStorage
    function getUsers() {
        return getStorage(STORAGE_KEYS.users, []);
    }

    // Guarda el array de usuarios en localStorage
    function saveUsers(users) {
        setStorage(STORAGE_KEYS.users, users);
    }

    // Obtiene el array de mensajes de contacto desde localStorage
    function getContacts() {
        return getStorage(STORAGE_KEYS.contacts, []);
    }

    // Guarda el array de mensajes de contacto en localStorage
    function saveContacts(messages) {
        setStorage(STORAGE_KEYS.contacts, messages);
    }

    // ====================================================================
    // FUNCIONES DE INTERFAZ DE USUARIO
    // ====================================================================
    // Mostrar/ocultar mensajes, actualizar información del usuario, etc.

    // Muestra un mensaje temporal en la UI con clase de color según el tipo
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

    // ====================================================================
    // FUNCIONES DE VALIDACIÓN
    // ====================================================================
    // Validación de emails, contraseñas y datos de formularios

    // Valida que el email tenga formato correcto (básica)
    function isValidEmail(email) {
        return /^\S+@\S+\.\S+$/.test((email || '').trim());
    }

    // Valida que la contraseña sea fuerte:
    // - Al menos 8 caracteres
    // - Contiene mayúscula, minúscula, número y símbolo
    function isStrongPassword(password) {
        const rules = [/.{8,}/, /[A-Z]/, /[a-z]/, /[0-9]/, /[^A-Za-z0-9]/];
        return rules.every((rule) => rule.test(password || ''));
    }

    // Valida los datos del formulario de registro
    // Retorna array de errores (vacío si es válido)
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

    // Valida los datos del formulario de login
    // Retorna array de errores (vacío si es válido)
    function validateLogin(data) {
        const errors = [];
        if (!data.correoLogin?.trim()) errors.push('Correo de inicio de sesión es obligatorio.');
        else if (!isValidEmail(data.correoLogin)) errors.push('Correo de inicio de sesión inválido.');
        if (!data.passwordLogin?.trim()) errors.push('Contraseña de inicio de sesión es obligatoria.');
        return errors;
    }

    // Valida los datos del formulario de contacto
    // Retorna array de errores (vacío si es válido)
    function validateContact(data) {
        const errors = [];
        if (!data.contactName?.trim()) errors.push('Tu nombre es obligatorio.');
        if (!data.contactEmail?.trim()) errors.push('Tu correo es obligatorio.');
        else if (!isValidEmail(data.contactEmail)) errors.push('Correo de contacto inválido.');
        if (!data.contactSubject?.trim()) errors.push('Asunto es obligatorio.');
        if (!data.contactMessage?.trim()) errors.push('El mensaje no puede estar vacío.');
        return errors;
    }

    // Extrae datos de un formulario en un objeto JavaScript
    // Usa FormData + Object.fromEntries para conversión
    function getFormData(form) {
        return Object.fromEntries(new FormData(form).entries());
    }

    // ====================================================================
    // FUNCIONES DE AUTENTICACIÓN Y USUARIO
    // ====================================================================
    // Registro, login, logout y gestión de sesión

    // Registra un nuevo usuario verificando que no exista duplicado
    // Guarda en localStorage con timestamp de creación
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

    // Autentica un usuario buscando coincidencia de correo + contraseña
    // Si es válido, guarda la sesión en localStorage
    function loginUser(correo, password) {
        const users = getUsers();
        const user = users.find((item) => item.correo === correo && item.password === password);
        if (!user) {
            return { ok: false, msg: 'Correo o contraseña incorrectos.' };
        }
        localStorage.setItem(STORAGE_KEYS.session, user.correo);
        return { ok: true, user };
    }

    // Cierra la sesión eliminando la cookie de session de localStorage
    // Actualiza la UI para mostrar formularios nuevamente
    function logout() {
        localStorage.removeItem(STORAGE_KEYS.session);
        updateUI();
        showMessage('Has cerrado sesión correctamente.', 'info');
    }

    // Guarda un mensaje de contacto en localStorage
    // Incluye timestamp del envío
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

    // ====================================================================
    // FUNCIONES DEL CARRUSEL
    // ====================================================================
    // Generación dinámica del carrusel, navegación, autoplay

    // Genera el carrusel completamente por JavaScript
    // Crea slides, botones prev/next y configura event listeners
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

    // Muestra la slide en el índice indicado
    // Maneja wrap-around (últimaa slide → primera slide)
    // Usa CSS transform para animación suave
    function showSlide(index) {
        if (!refs.carouselSlides) return;
        state.currentSlide = ((index % carouselItems.length) + carouselItems.length) % carouselItems.length;
        refs.carouselSlides.style.transform = `translateX(-${state.currentSlide * 100}%)`;
    }

    // Avanza a la siguiente slide (llamado por botón next)
    function showNextSlide() {
        showSlide(state.currentSlide + 1);
    }

    // Retrocede a la slide anterior (llamado por botón prev)
    function showPreviousSlide() {
        showSlide(state.currentSlide - 1);
    }

    // Inicia el autoplay del carrusel cada 6 segundos
    // Se detiene cuando el usuario pasa el mouse sobre él
    function startAutoRotate() {
        stopAutoRotate();
        state.intervalId = window.setInterval(showNextSlide, state.autoRotateMs);
    }

    // Detiene el autoplay del carrusel
    // Se llama cuando el usuario pasa el mouse sobre él o durante cambios manuales
    function stopAutoRotate() {
        if (state.intervalId) {
            window.clearInterval(state.intervalId);
            state.intervalId = null;
        }
    }

    // Inicializa el carrusel: renderiza, muestra primer slide e inicia autoplay
    // Se ejecuta solo una vez cuando el usuario inicia sesión
    function initCarousel() {
        if (!refs.carousel || state.initialized) return;
        renderCarousel();
        showSlide(0);
        startAutoRotate();
        state.initialized = true;
    }

    // Muestra/oculta todas las tarjetas de autenticación (registro, login, contacto)
    // Usado para mostrar solo el panel de usuario tras login
    function hideAuthCards(hidden) {
        document.querySelectorAll('.auth-card').forEach((card) => {
            card.classList.toggle('hidden', hidden);
        });
    }

    // ====================================================================
    // GESTOR CENTRAL DE INTERFAZ
    // ====================================================================
    // Actualiza toda la UI según el estado de login del usuario

    // Actualiza la UI completa según si hay sesión activa
    // Muestra/oculta formularios, panel de usuario y carrusel
    function updateUI() {
        const sessionCorreo = localStorage.getItem(STORAGE_KEYS.session);
        const users = getUsers();
        const user = users.find((item) => item.correo === sessionCorreo);
        const isLogged = Boolean(user);

        refs.userPanel?.classList.toggle('hidden', !isLogged);
        refs.carouselSection?.classList.toggle('hidden', !isLogged);
        hideAuthCards(isLogged);

        if (isLogged && refs.saludo) {
            refs.saludo.textContent = `${user.nombre} · ${user.correo}`;
            initCarousel();
        }
    }

    // ====================================================================
    // MANEJADORES DE EVENTOS DE FORMULARIOS
    // ====================================================================
    // Procesa submit de cada formulario con validación y feedback

    // Manejador del formulario de registro
    // Valida, registra usuario, muestra mensajes
    function handleRegistro(event) {
        event.preventDefault();
        if (!refs.registroForm) return;

        const data = getFormData(refs.registroForm);
        const errors = validateRegistration(data);
        if (errors.length > 0) {
            showMessage(errors[0], 'error');
            return;
        }

        const result = registerUser(data);
        if (!result.ok) {
            showMessage(result.msg, 'error');
            return;
        }

        const loginResponse = loginUser(data.correo.trim(), data.password);
        refs.registroForm.reset();

        if (loginResponse.ok) {
            updateUI();
            showMessage(`Usuario registrado con éxito. Bienvenido ${loginResponse.user.nombre}.`, 'success');
            return;
        }

        showMessage('Usuario registrado con éxito. Ya puedes iniciar sesión.', 'success');
    }

    // Manejador del formulario de login
    // Valida, autentica usuario, actualiza UI si es correcto
    function handleLogin(event) {
        event.preventDefault();
        if (!refs.loginForm) return;

        const data = getFormData(refs.loginForm);
        const errors = validateLogin(data);
        if (errors.length > 0) {
            showMessage(errors[0], 'error');
            return;
        }

        const response = loginUser(data.correoLogin.trim(), data.passwordLogin);
        if (!response.ok) {
            showMessage(response.msg, 'error');
            return;
        }

        refs.loginForm.reset();
        showMessage(`Bienvenido ${response.user.nombre}. Carrusel listo para explorar.`, 'success');
        updateUI();
    }

    // Manejador del formulario de contacto
    // Valida, guarda el mensaje en localStorage, limpia formulario
    function handleContact(event) {
        event.preventDefault();
        if (!refs.contactForm) return;

        const data = getFormData(refs.contactForm);
        const errors = validateContact(data);
        if (errors.length > 0) {
            showMessage(errors[0], 'error');
            return;
        }

        saveContactMessage(data);
        refs.contactForm.reset();
        showMessage('Mensaje enviado correctamente. Gracias por contactarnos.', 'success');
    }

    // ====================================================================
    // INICIALIZACIÓN DEL MÓDULO
    // ====================================================================
    // Se ejecuta cuando carga el script para conectar eventos

    function init() {
        refs.registroForm?.addEventListener('submit', handleRegistro);
        refs.loginForm?.addEventListener('submit', handleLogin);
        refs.contactForm?.addEventListener('submit', handleContact);
        refs.logoutBtn?.addEventListener('click', logout);
        refs.userPanel?.classList.add('hidden');
        updateUI();
    }

    // Ejecuta la inicialización del módulo cuando carga el script
    init();
})();
// Fin del módulo. El IIFE encerrará todas las variables y funciones.
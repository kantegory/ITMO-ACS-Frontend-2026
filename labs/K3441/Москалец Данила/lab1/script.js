const services = [
    { id: 1, name: "Охрана объектов", company: "Рубеж", price: 1800, discount: 15 },
    { id: 2, name: "Пультовое наблюдение", company: "Рубеж", price: 2800 },
    { id: 3, name: "Охрана объектов", company: "Дозор", price: 1800 },
    { id: 4, name: "Пультовое наблюдение", company: "Дозор", price: 2800 }
];

const demoUser = { email: "vera@example.test", firstName: "Вера", lastName: "Павлова" };
const demoRequests = [
    { email: demoUser.email, serviceId: 3, status: "На рассмотрении", description: "" },
    { email: demoUser.email, serviceId: 1, status: "Принята", description: "Демонстрационная заявка на охрану объекта" }
];

function getUsers() {
    return JSON.parse(localStorage.getItem("sangel-users")) || [];
}

function getUser(email) {
    if (email === demoUser.email) return demoUser;
    return getUsers().find(user => user.email === email);
}

function getRequests() {
    return JSON.parse(localStorage.getItem("sangel-requests")) || demoRequests;
}

async function passwordHash(email, password) {
    const data = new TextEncoder().encode(email + ":" + password);
    const hash = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
}

function showFormError(message) {
    const error = document.getElementById("form-error");
    error.textContent = message;
    error.hidden = false;
}

function openProfile(email) {
    sessionStorage.setItem("sangel-email", email);
    location.href = "profile.html";
}

const currentUser = getUser(sessionStorage.getItem("sangel-email"));
if (currentUser) {
    document.querySelectorAll("[data-guest]").forEach(link => link.hidden = true);
}

const loginForm = document.getElementById("login-form");
if (loginForm) {
    loginForm.addEventListener("submit", async event => {
        event.preventDefault();
        const fields = new FormData(loginForm);
        const email = fields.get("email").toLowerCase();
        const password = fields.get("password");
        const user = getUser(email);
        const correctPassword = user === demoUser
            ? password === "1234"
            : user && user.passwordHash === await passwordHash(email, password);

        if (correctPassword) {
            openProfile(email);
        } else {
            showFormError("Проверьте почту и пароль.");
        }
    });
}

const registerForm = document.getElementById("register-form");
if (registerForm) {
    registerForm.addEventListener("submit", async event => {
        event.preventDefault();
        const fields = new FormData(registerForm);
        const firstName = fields.get("first_name").trim();
        const lastName = fields.get("last_name").trim();
        const email = fields.get("email").toLowerCase();

        if (!firstName || !lastName) {
            showFormError("Введите имя и фамилию.");
            return;
        }

        const hash = await passwordHash(email, fields.get("password"));
        if (getUser(email)) {
            showFormError("Эта почта уже зарегистрирована.");
            return;
        }

        const users = getUsers();
        users.push({ email, firstName, lastName, passwordHash: hash });
        localStorage.setItem("sangel-users", JSON.stringify(users));
        openProfile(email);
    });
}

function finalPrice(service) {
    return service.price * (100 - (service.discount || 0)) / 100;
}

const formatPrice = new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0
});

const filters = document.getElementById("filters");
if (filters) {
    const cards = document.getElementById("services");
    const template = document.getElementById("service-card");
    const dialog = document.getElementById("request-dialog");
    const requestForm = document.getElementById("request-form");
    let selectedService;

    function renderServices(results) {
        cards.replaceChildren();
        for (const service of results) {
            const card = template.content.cloneNode(true);
            card.querySelector(".service-company").textContent = service.company;
            card.querySelector(".service-name").textContent = service.name;
            card.querySelector(".service-price").textContent = formatPrice.format(finalPrice(service));

            if (service.discount) {
                const oldPrice = card.querySelector(".service-old-price");
                oldPrice.textContent = formatPrice.format(service.price);
                oldPrice.hidden = false;
            }

            card.querySelector("button").addEventListener("click", () => {
                selectedService = service;
                document.getElementById("request-service").textContent = service.name + " — " + service.company;
                document.getElementById("request-login").hidden = Boolean(currentUser);
                requestForm.hidden = !currentUser;
                requestForm.reset();
                dialog.showModal();
            });
            cards.append(card);
        }

        document.getElementById("results-count").textContent = "Найдено: " + results.length;
        document.getElementById("no-results").hidden = results.length !== 0;
    }

    filters.addEventListener("submit", event => {
        event.preventDefault();
        const fields = new FormData(filters);
        const search = fields.get("search").trim().toLowerCase();
        const category = fields.get("category");
        const price = fields.get("price");
        const withDiscount = fields.has("discount");

        const results = services.filter(service => {
            const text = (service.name + " " + service.company).toLowerCase();
            return text.includes(search)
                && (!category || service.name === category)
                && (price === "" || finalPrice(service) <= Number(price))
                && (!withDiscount || service.discount);
        });
        renderServices(results);
    });

    filters.addEventListener("reset", () => renderServices(services));

    requestForm.addEventListener("submit", event => {
        event.preventDefault();
        if (!currentUser || !selectedService) return;

        const requests = getRequests();
        requests.unshift({
            email: currentUser.email,
            serviceId: selectedService.id,
            status: "На рассмотрении",
            description: document.getElementById("description").value.trim()
        });
        localStorage.setItem("sangel-requests", JSON.stringify(requests));
        location.href = "profile.html";
    });

    renderServices(services);
}

const profile = document.getElementById("profile");
if (profile && currentUser) {
    profile.hidden = false;
    document.getElementById("profile-name").textContent = currentUser.firstName + " " + currentUser.lastName;
    document.getElementById("profile-email").textContent = currentUser.email;

    const requests = getRequests().filter(request => request.email === currentUser.email);
    const list = document.getElementById("requests");
    const template = document.getElementById("request-item");

    for (const request of requests) {
        const service = services.find(item => item.id === request.serviceId);
        const entry = template.content.cloneNode(true);
        entry.querySelector(".request-name").textContent = service.name;
        entry.querySelector(".request-company").textContent = service.company;
        entry.querySelector(".request-status").textContent = request.status;
        const description = entry.querySelector(".request-description");
        description.textContent = request.description;
        description.hidden = !request.description;
        list.append(entry);
    }

    document.getElementById("no-requests").hidden = requests.length !== 0;

    document.getElementById("logout").addEventListener("click", () => {
        sessionStorage.removeItem("sangel-email");
        location.href = "login.html";
    });
} else if (profile) {
    document.getElementById("guest-profile").hidden = false;
}

window.addEventListener("pageshow", event => {
    if (event.persisted) location.reload();
});

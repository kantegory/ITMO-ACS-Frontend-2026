const tokenKey = "sangel-lab2-token";
let accessToken = sessionStorage.getItem(tokenKey);

function updateNavigation() {
    document.querySelectorAll("[data-guest]").forEach(link => {
        link.classList.toggle("d-none", Boolean(accessToken));
    });
}

function clearSession() {
    accessToken = null;
    sessionStorage.removeItem(tokenKey);
    updateNavigation();
}

async function api(path, { method = "GET", data, authorized = false, signal } = {}) {
    const headers = {};
    if (data !== undefined) headers["Content-Type"] = "application/json";
    if (authorized && accessToken) headers.Authorization = "Bearer " + accessToken;

    let response;
    try {
        response = await fetch("/api" + path, {
            method,
            headers,
            body: JSON.stringify(data),
            signal
        });
    } catch (error) {
        if (error.name === "AbortError") throw error;
        throw new Error("Не удалось связаться с сервером. Попробуйте ещё раз.");
    }

    const result = await response.json().catch(() => null);
    if (!response.ok) {
        const message = typeof result === "string" ? result : "Сервер не смог обработать запрос.";
        throw Object.assign(new Error(message), { status: response.status });
    }
    return result;
}

function showError(container, message) {
    const alert = document.createElement("p");
    alert.className = "alert alert-danger";
    alert.textContent = message;
    container.replaceChildren(alert);
}

const formError = document.getElementById("form-error");
let invalidField;
let fieldDescription;

function clearFormError() {
    if (invalidField) {
        invalidField.removeAttribute("aria-invalid");
        if (fieldDescription) {
            invalidField.setAttribute("aria-describedby", fieldDescription);
        } else {
            invalidField.removeAttribute("aria-describedby");
        }
    }
    invalidField = null;
    formError.replaceChildren();
}

function showFormError(message, field) {
    clearFormError();
    showError(formError, message);
    if (!field) return;
    invalidField = field;
    fieldDescription = field.getAttribute("aria-describedby");
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", fieldDescription ? fieldDescription + " form-error" : "form-error");
    field.focus();
}

function setupAuth(form, registering) {
    const submit = form.querySelector('button[type="submit"]');
    form.addEventListener("input", clearFormError);
    form.addEventListener("submit", async event => {
        event.preventDefault();
        clearFormError();
        const fields = new FormData(form);
        const email = fields.get("email").toLowerCase();
        const password = fields.get("password");
        const data = { email, password };

        if (registering) {
            data.firstName = fields.get("first_name").trim();
            data.lastName = fields.get("last_name").trim();
            if (!data.firstName || !data.lastName) {
                const field = data.firstName ? form.elements.last_name : form.elements.first_name;
                showFormError(data.firstName ? "Введите фамилию." : "Введите имя.", field);
                return;
            }
        }

        submit.disabled = true;
        try {
            const result = await api(registering ? "/register" : "/login", { method: "POST", data });
            sessionStorage.setItem(tokenKey, result.accessToken);
            location.href = "profile.html";
        } catch (error) {
            if (!registering && (error.status === 400 || error.status === 401)) {
                showFormError("Проверьте почту и пароль.", form.elements.password);
            } else if (registering && error.message === "Email already exists") {
                showFormError("Эта почта уже зарегистрирована.", form.elements.email);
            } else if (registering && error.status === 409) {
                showFormError(error.message, form.elements.email);
            } else if (registering && error.message === "Пароль должен занимать не более 72 байт.") {
                showFormError(error.message, form.elements.password);
            } else if (registering && error.status === 400) {
                showFormError("Проверьте введённые данные.");
            } else {
                showFormError("Не удалось завершить запрос. Попробуйте ещё раз.");
            }
        } finally {
            submit.disabled = false;
        }
    });
}

const formatPrice = new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0
});

function setupCatalog(filters) {
    const cards = document.getElementById("services");
    const template = document.getElementById("service-card");
    const counter = document.getElementById("results-count");
    const catalogError = document.getElementById("catalog-error");
    const dialog = document.getElementById("request-dialog");
    const requestForm = document.getElementById("request-form");
    const requestLogin = document.getElementById("request-login");
    const requestError = document.getElementById("request-error");
    const requestButton = requestForm.querySelector('button[type="submit"]');
    let selectedService;
    let pendingSearch;

    function openRequest(service) {
        selectedService = service;
        document.getElementById("request-service").textContent = service.name + " — " + service.company;
        requestLogin.classList.toggle("d-none", Boolean(accessToken));
        requestForm.classList.toggle("d-none", !accessToken);
        requestForm.reset();
        requestError.replaceChildren();
        dialog.showModal();
    }

    function renderServices(services) {
        for (const service of services) {
            const card = template.content.cloneNode(true);
            const company = card.querySelector(".service-company");
            company.id = "service-company-" + service.id;
            company.textContent = service.company;
            const name = card.querySelector(".service-name");
            name.id = "service-name-" + service.id;
            name.textContent = service.name;
            card.querySelector(".service-price").textContent = formatPrice.format(service.price);

            if (service.discount) {
                card.querySelector(".service-price-label").textContent = "Цена со скидкой:";
                card.querySelector(".service-old-price").textContent = formatPrice.format(service.oldPrice);
                card.querySelector(".service-discount").classList.remove("d-none");
            }

            const button = card.querySelector("button");
            button.id = "request-button-" + service.id;
            button.setAttribute("aria-labelledby", [button.id, name.id, company.id].join(" "));
            button.addEventListener("click", () => openRequest(service));
            cards.append(card);
        }

        counter.textContent = services.length ? "Найдено: " + services.length : "Услуги не найдены.";
    }

    async function loadServices(query = new URLSearchParams()) {
        pendingSearch?.abort();
        const search = new AbortController();
        pendingSearch = search;
        cards.replaceChildren();
        catalogError.replaceChildren();
        cards.setAttribute("aria-busy", "true");
        counter.textContent = "Загружаем услуги…";

        try {
            const services = await api("/services?" + query, { signal: search.signal });
            if (pendingSearch === search) renderServices(services);
        } catch (error) {
            if (pendingSearch !== search) return;
            counter.textContent = "";
            showError(catalogError, "Не удалось загрузить услуги. Нажмите «Найти», чтобы повторить.");
        } finally {
            if (pendingSearch === search) cards.removeAttribute("aria-busy");
        }
    }

    filters.addEventListener("submit", event => {
        event.preventDefault();
        const fields = new FormData(filters);
        const query = new URLSearchParams();
        const search = fields.get("search").trim();
        const category = fields.get("category");
        const price = fields.get("price");
        if (search) query.set("q", search);
        if (category) query.set("category", category);
        if (price !== "") query.set("price_lte", price);
        if (fields.has("discount")) query.set("discount_gte", "1");
        loadServices(query);
    });

    filters.addEventListener("reset", () => loadServices());

    requestForm.addEventListener("submit", async event => {
        event.preventDefault();
        if (!accessToken || !selectedService) return;

        requestError.replaceChildren();
        requestButton.disabled = true;
        const data = {
            serviceId: selectedService.id,
            description: document.getElementById("description").value.trim()
        };
        try {
            await api("/requests", { method: "POST", data, authorized: true });
            location.href = "profile.html";
        } catch (error) {
            if (error.status === 401) {
                clearSession();
                requestLogin.classList.remove("d-none");
                requestForm.classList.add("d-none");
                requestLogin.querySelector("a").focus();
                showError(requestError, "Сеанс завершён. Войдите снова.");
            } else {
                showError(requestError, "Не удалось создать заявку. Попробуйте ещё раз.");
            }
        } finally {
            requestButton.disabled = false;
        }
    });

    loadServices();
}

async function loadProfile(profile) {
    const guest = document.getElementById("guest-profile");
    const status = document.getElementById("profile-status");
    if (!accessToken) {
        guest.classList.remove("d-none");
        return;
    }

    status.textContent = "Загружаем профиль и заявки…";
    try {
        const [user, requests] = await Promise.all([
            api("/me", { authorized: true }),
            api("/requests", { authorized: true })
        ]);
        document.getElementById("profile-name").textContent = user.firstName + " " + user.lastName;
        document.getElementById("profile-email").textContent = user.email;

        const list = document.getElementById("requests");
        const template = document.getElementById("request-item");
        for (const request of requests) {
            const entry = template.content.cloneNode(true);
            entry.querySelector(".request-name").textContent = request.service?.name || "Услуга";
            entry.querySelector(".request-company").textContent = request.service?.company || "";
            entry.querySelector(".request-status").textContent = request.status;
            const description = entry.querySelector(".request-description");
            description.textContent = request.description;
            if (request.description) description.classList.remove("d-none");
            list.append(entry);
        }
        document.getElementById("no-requests").classList.toggle("d-none", requests.length !== 0);
        profile.classList.remove("d-none");
        status.textContent = "";
    } catch (error) {
        if (error.status === 401) {
            clearSession();
            guest.classList.remove("d-none");
            status.textContent = "Сеанс завершён.";
        } else {
            status.textContent = "Не удалось загрузить профиль. Попробуйте обновить страницу.";
        }
    }
}

updateNavigation();

const accountForm = document.getElementById("account-form");
if (accountForm) setupAuth(accountForm, accountForm.hasAttribute("data-register"));

const filters = document.getElementById("filters");
if (filters) setupCatalog(filters);

const profile = document.getElementById("profile");
if (profile) {
    loadProfile(profile);
    document.getElementById("logout").addEventListener("click", () => {
        clearSession();
        location.href = "login.html";
    });
}

window.addEventListener("pageshow", event => {
    if (event.persisted) location.reload();
});

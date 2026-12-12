const accountForm = document.getElementById("account-form");
if (accountForm) {
    accountForm.addEventListener("submit", event => {
        event.preventDefault();
        location.href = "profile.html";
    });
}

const searchForm = document.getElementById("search-form");
if (searchForm) {
    const cards = document.querySelectorAll("[data-category]");
    const result = document.getElementById("search-result");

    searchForm.addEventListener("submit", event => {
        event.preventDefault();
        const query = document.getElementById("query").value.trim().toLowerCase();
        const category = document.getElementById("category").value;
        const maxPrice = document.getElementById("max-price").value;
        let found = 0;

        for (const card of cards) {
            const service = card.querySelector("[data-service]").dataset.service.toLowerCase();
            const matches = service.includes(query)
                && (!category || card.dataset.category === category)
                && (maxPrice === "" || Number(card.dataset.price) <= Number(maxPrice));
            if (matches) {
                card.classList.remove("d-none");
                found++;
            } else {
                card.classList.add("d-none");
            }
        }

        result.classList.toggle("d-none", found > 0);
    });

    searchForm.addEventListener("reset", () => {
        for (const card of cards) card.classList.remove("d-none");
        result.classList.add("d-none");
    });

    const dialog = document.getElementById("order-dialog");
    const orderForm = document.getElementById("order-form");
    const orderService = document.getElementById("order-service");
    const orderResult = document.getElementById("order-result");

    for (const button of document.querySelectorAll("[data-service]")) {
        button.addEventListener("click", () => {
            orderService.textContent = button.dataset.service;
            orderForm.reset();
            orderResult.classList.add("d-none");
            dialog.showModal();
        });
    }

    orderForm.addEventListener("submit", event => {
        event.preventDefault();
        dialog.close();
        orderResult.textContent = "Учебная заявка подтверждена: " + orderService.textContent + ".";
        orderResult.classList.remove("d-none");
    });
}

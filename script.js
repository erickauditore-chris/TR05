
let tickets = JSON.parse(localStorage.getItem("tickets")) || [
    {
        id: 1025,
        title: "Computador não liga",
        user: "Carlos Silva",
        category: "Hardware",
        priority: "Alta",
        status: "Aberto"
    },
    {
        id: 1024,
        title: "Problema no Outlook",
        user: "Maria Souza",
        category: "Software",
        priority: "Média",
        status: "Em andamento"
    },
    {
        id: 1023,
        title: "Solicitação de acesso VPN",
        user: "João Santos",
        category: "Acesso",
        priority: "Baixa",
        status: "Pendente"
    },
    {
        id: 1022,
        title: "Impressora sem conexão",
        user: "Ana Costa",
        category: "Impressora",
        priority: "Alta",
        status: "Resolvido"
    }
];

function saveTickets() {
    localStorage.setItem("tickets", JSON.stringify(tickets));
}

function navigate(page) {
    document.querySelectorAll(".page").forEach(element => {
        element.classList.remove("active");
    });

    document.querySelectorAll(".menu-item").forEach(element => {
        element.classList.remove("active");
    });

    document.getElementById(page).classList.add("active");

    const selected = document.querySelector(
        `.menu-item[data-page="${page}"]`
    );

    if (selected) {
        selected.classList.add("active");
    }

    document.getElementById("page-title").textContent =
        selected ? selected.textContent.trim() : page;

    if (page === "relatorios") {
        renderReports();
    }

    document.getElementById("sidebar").classList.remove("show");
}

document.querySelectorAll(".menu-item").forEach(item => {
    item.addEventListener("click", function(event) {
        event.preventDefault();
        navigate(this.dataset.page);
    });
});

function toggleMenu() {
    document.getElementById("sidebar").classList.toggle("show");
}

function openModal() {
    document.getElementById("ticketModal").classList.add("show");
}

function closeModal() {
    document.getElementById("ticketModal").classList.remove("show");
}

document.getElementById("ticketForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const newTicket = {
        id: Math.max(0, ...tickets.map(t => t.id)) + 1,
        title: document.getElementById("ticketTitle").value,
        user: document.getElementById("ticketUser").value,
        category: document.getElementById("ticketCategory").value,
        priority: document.getElementById("ticketPriority").value,
        status: "Aberto"
    };

    tickets.unshift(newTicket);

    saveTickets();
    renderAll();

    this.reset();
    closeModal();

    alert("Chamado cadastrado com sucesso!");
});

function statusClass(status) {
    return status.toLowerCase().replace(" ", "-");
}

function renderStats() {
    document.getElementById("totalTickets").textContent =
        tickets.length;

    document.getElementById("openTickets").textContent =
        tickets.filter(t => t.status === "Aberto").length;

    document.getElementById("progressTickets").textContent =
        tickets.filter(t => t.status === "Em andamento").length;

    document.getElementById("resolvedTickets").textContent =
        tickets.filter(t => t.status === "Resolvido").length;
}

function renderRecent() {
    const tbody = document.getElementById("recentTickets");

    tbody.innerHTML = tickets.slice(0, 5).map(t => `
        <tr>
            <td>#${t.id}</td>
            <td>${escapeHTML(t.title)}</td>
            <td>${escapeHTML(t.user)}</td>
            <td>
                <span class="status ${statusClass(t.status)}">
                    ${escapeHTML(t.status)}
                </span>
            </td>
        </tr>
    `).join("");
}

function renderTickets() {
    const tbody = document.getElementById("ticketTable");

    const search = document.getElementById("searchTicket")
        .value.toLowerCase();

    const status = document.getElementById("filterStatus").value;

    const filtered = tickets.filter(t => {
        const matchesSearch = [
            t.id, t.title, t.user, t.category, t.priority
        ].some(value => String(value).toLowerCase().includes(search));

        return matchesSearch && (!status || t.status === status);
    });

    tbody.innerHTML = filtered.map(t => `
        <tr>
            <td>#${t.id}</td>
            <td>${escapeHTML(t.title)}</td>
            <td>${escapeHTML(t.user)}</td>
            <td>${escapeHTML(t.category)}</td>
            <td>${escapeHTML(t.priority)}</td>
            <td>
                <select onchange="changeStatus(${t.id}, this.value)">
                    ${["Aberto", "Em andamento", "Pendente", "Resolvido"]
                        .map(s => `
                            <option value="${s}" ${t.status === s ? "selected" : ""}>
                                ${s}
                            </option>
                        `).join("")}
                </select>
            </td>
        </tr>
    `).join("");

    if (!filtered.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center">
                    Nenhum chamado encontrado.
                </td>
            </tr>
        `;
    }
}

function changeStatus(id, newStatus) {
    tickets = tickets.map(t => {
        if (t.id === id) {
            return { ...t, status: newStatus };
        }

        return t;
    });

    saveTickets();
    renderAll();
}

function renderSummary() {
    const summary = document.getElementById("ticketSummary");

    const statuses = [
        { name: "Aberto", color: "#df922c" },
        { name: "Em andamento", color: "#2878e8" },
        { name: "Pendente", color: "#8056d9" },
        { name: "Resolvido", color: "#20a36a" }
    ];

    summary.innerHTML = statuses.map(s => {
        const count = tickets.filter(t => t.status === s.name).length;

        const percentage = tickets.length
            ? (count / tickets.length) * 100
            : 0;

        return `
            <div class="summary-item">
                <div class="summary-info">
                    <span>${s.name}</span>
                    <strong>${count}</strong>
                </div>

                <div class="progress-bar">
                    <div class="progress-fill"
                        style="width:${percentage}%; background:${s.color}">
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

function renderReports() {
    const total = tickets.length;
    const resolved = tickets.filter(t => t.status === "Resolvido").length;
    const open = tickets.filter(t => t.status === "Aberto").length;

    document.getElementById("reportContent").innerHTML = `
        <p>Total de chamados: <strong>${total}</strong></p>
        <p>Chamados resolvidos: <strong>${resolved}</strong></p>
        <p>Chamados abertos: <strong>${open}</strong></p>
        <p>Taxa de resolução: <strong>
            ${total ? ((resolved / total) * 100).toFixed(1) : 0}%
        </strong></p>
    `;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function renderAll() {
    renderStats();
    renderRecent();
    renderTickets();
    renderSummary();
}

renderAll();

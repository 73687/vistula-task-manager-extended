let SUPABASE_URL = "";
let SUPABASE_KEY = "";
let categories = [];

function getHeaders() {
    const headers = {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json",
        Prefer: "return=representation"
    };
    if (SUPABASE_KEY.startsWith("eyJ")) {
        headers.Authorization = `Bearer ${SUPABASE_KEY}`;
    }
    return headers;
}

async function init() {
    const res = await fetch("config.json");
    const config = await res.json();
    SUPABASE_URL = config.supabaseUrl;
    SUPABASE_KEY = config.supabaseAnonKey;

    await loadCategories();
    await loadTasks();
}

// GET /categories?select=*
async function loadCategories() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/categories?select=*&order=id.asc`, {
        headers: getHeaders()
    });
    categories = await res.json();

    const badges = document.getElementById("categories-list");
    const taskSelect = document.getElementById("task-category");
    const filterSelect = document.getElementById("filter-category");
    const editSelect = document.getElementById("edit-category");

    badges.innerHTML = "";
    taskSelect.innerHTML = '<option value="">Select category...</option>';
    filterSelect.innerHTML = '<option value="all">All Categories</option>';
    editSelect.innerHTML = "";

    categories.forEach((cat) => {
        badges.innerHTML += `<span class="badge">${cat.name}</span>`;
        taskSelect.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
        filterSelect.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
        editSelect.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
    });
}

// GET /tasks?select=*,categories(name) + фильтры
async function loadTasks() {
    const categoryFilter = document.getElementById("filter-category").value;
    const statusFilter = document.getElementById("filter-status").value;

    let url = `${SUPABASE_URL}/rest/v1/tasks?select=*,categories(name)&order=id.asc`;
    if (categoryFilter !== "all") {
        url += `&category_id=eq.${categoryFilter}`;
    }
    if (statusFilter !== "all") {
        url += `&completed=eq.${statusFilter}`;
    }

    const res = await fetch(url, { headers: getHeaders() });
    const tasks = await res.json();

    const list = document.getElementById("tasks-list");
    if (tasks.length === 0) {
        list.innerHTML = "<p>No tasks found.</p>";
        return;
    }

    list.innerHTML = tasks
        .map((task) => {
            const categoryName = task.categories ? task.categories.name : "No category";
            return `
        <div class="task-item ${task.completed ? "completed" : ""}">
          <div class="task-info">
            <div>
              <span class="task-title">${escapeHtml(task.title)}</span>
              <span class="badge">${escapeHtml(categoryName)}</span>
            </div>
            ${task.description ? `<p class="task-desc">${escapeHtml(task.description)}</p>` : ""}
          </div>
          <div class="task-actions">
            <button class="btn btn-secondary btn-small" onclick="toggleTask(${task.id}, ${!task.completed})">
              ${task.completed ? "Undo" : "Complete"}
            </button>
            <button class="btn btn-primary btn-small" onclick='openEditModal(${JSON.stringify(task)})'>
              Edit
            </button>
            <button class="btn btn-danger btn-small" onclick="deleteTask(${task.id})">
              Delete
            </button>
          </div>
        </div>
      `;
        })
        .join("");
}

// POST /categories
document.getElementById("category-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = document.getElementById("category-name");
    const name = input.value.trim();
    if (!name) return;

    await fetch(`${SUPABASE_URL}/rest/v1/categories`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ name })
    });

    input.value = "";
    await loadCategories();
});

// POST /tasks
document.getElementById("task-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("task-title").value.trim();
    const description = document.getElementById("task-description").value.trim();
    const categoryId = Number(document.getElementById("task-category").value);

    await fetch(`${SUPABASE_URL}/rest/v1/tasks`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
            title,
            description,
            completed: false,
            category_id: categoryId
        })
    });

    e.target.reset();
    await loadTasks();
});

// PATCH /tasks?id=eq.X (статус выполнения)
async function toggleTask(id, completed) {
    await fetch(`${SUPABASE_URL}/rest/v1/tasks?id=eq.${id}`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ completed })
    });
    await loadTasks();
}

// PATCH /tasks?id=eq.X (редактирование и смена категории)
function openEditModal(task) {
    document.getElementById("edit-id").value = task.id;
    document.getElementById("edit-title").value = task.title;
    document.getElementById("edit-description").value = task.description || "";
    document.getElementById("edit-category").value = task.category_id || "";
    document.getElementById("edit-modal").classList.remove("hidden");
}

document.getElementById("cancel-edit").addEventListener("click", () => {
    document.getElementById("edit-modal").classList.add("hidden");
});

document.getElementById("edit-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("edit-id").value;
    const title = document.getElementById("edit-title").value.trim();
    const description = document.getElementById("edit-description").value.trim();
    const categoryId = Number(document.getElementById("edit-category").value);

    await fetch(`${SUPABASE_URL}/rest/v1/tasks?id=eq.${id}`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({
            title,
            description,
            category_id: categoryId
        })
    });

    document.getElementById("edit-modal").classList.add("hidden");
    await loadTasks();
});

// DELETE /tasks?id=eq.X
async function deleteTask(id) {
    await fetch(`${SUPABASE_URL}/rest/v1/tasks?id=eq.${id}`, {
        method: "DELETE",
        headers: getHeaders()
    });
    await loadTasks();
}

document.getElementById("filter-category").addEventListener("change", loadTasks);
document.getElementById("filter-status").addEventListener("change", loadTasks);

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

init();
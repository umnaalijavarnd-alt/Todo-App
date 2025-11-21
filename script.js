let tasks = [];
let editingIndex = null;
let filter = "all";
let sortBy = "priority";

function loadTasks() {
  const saved = localStorage.getItem("tasks_v2");
  tasks = saved ? JSON.parse(saved) : [];
}
function saveTasks() {
  localStorage.setItem("tasks_v2", JSON.stringify(tasks));
}

document.getElementById("login-btn").onclick = () => {
  const name = document.getElementById("name-input").value.trim() || "User";
  localStorage.setItem("username", name);
  initApp();
};

document.getElementById("logout-btn").onclick = () => {
  localStorage.removeItem("username");
  document.getElementById("app-screen").classList.add("hidden");
  document.getElementById("login-screen").classList.remove("hidden");
};

function initApp() {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("app-screen").classList.remove("hidden");
  document.getElementById("username").textContent =
    localStorage.getItem("username") || "User";
  loadTasks();
  render();
}
if (localStorage.getItem("username")) initApp();


function filterAndSort(list) {
  console.log("list",list);
  let filtered = list.filter(t => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });
console.log("filtered",filtered);
  filtered.sort((a, b) => {
    if (sortBy === "priority") {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a.priority] - order[b.priority];
    }
    if (sortBy === "due") {
      const aDue = a.due ? new Date(a.due).getTime() : Infinity;
      const bDue = b.due ? new Date(b.due).getTime() : Infinity;
      return aDue - bDue;
    }
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  return filtered;
}


function renderTaskCard(task, index) {
  const isOverdue =
    task.due && new Date(task.due) < new Date() && !task.completed;

  const priorityColor =
    task.priority === "high"
      ? "bg-red-500"
      : task.priority === "medium"
      ? "bg-yellow-500"
      : "bg-green-500";

  const div = document.createElement("div");

  div.className = `
    bg-white p-5 sm:p-6 rounded-xl shadow-md border-l-8
    ${isOverdue ? "border-red-600 bg-red-50" : "border-gray-200"}
  `;

  div.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">

      <div class="flex items-start gap-4">
        <input type="checkbox"
          ${task.completed ? "checked" : ""}
          class="complete-box w-6 h-6 mt-1 rounded text-indigo-600 flex-shrink-0">

        <div class="flex flex-col">
          <span class="text-lg break-words ${task.completed ? "line-through text-gray-500" : "text-gray-800"}">
            ${(task.text)}
          </span>

          <div class="flex flex-wrap gap-2 mt-3 text-sm items-center">
            <span class="px-3 py-1 text-white rounded-full font-bold ${priorityColor}">
              ${task.priority.toUpperCase()}
            </span>

            ${
              task.due
                ? `<span class="${isOverdue ? "text-red-600 font-semibold" : "text-gray-600"}">
                    Due: ${new Date(task.due).toLocaleString()}
                  </span>`
                : ""
            }
          </div>
        </div>
      </div>

      <div class="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
        <button class="edit-btn w-full sm:w-auto bg-amber-500 text-white px-5 py-2 rounded-lg hover:bg-amber-600 transition">
          Edit
        </button>

        <button class="delete-btn w-full sm:w-auto bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 transition">
          Delete
        </button>
      </div>
    </div>
  `;

 
  div.querySelector(".complete-box").onchange = () => {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    render();
  };

  div.querySelector(".edit-btn").onclick = () => openModal(index);

  div.querySelector(".delete-btn").onclick = () => {
    if (confirm("Delete this task?")) {
      tasks.splice(index, 1);
      saveTasks();
      render();
    }
  };

  return div;
}


function render() {
  const container = document.getElementById("tasks-container");
  container.innerHTML = "";

  const filtered = filterAndSort(tasks);

  if (filtered.length === 0) {
    container.innerHTML =
      `<p class="text-center text-gray-500 py-16 text-xl">No tasks yet! Click "+ Add New Task"</p>`;
    return;
  }

  filtered.forEach(task => {
    const index = tasks.indexOf(task);
    container.appendChild(renderTaskCard(task, index));
  });
}



function openModal(index) {
  editingIndex = index;
  const task = index !== null ? tasks[index] : null;

  document.getElementById("modal-title").textContent =
    task ? "Edit Task" : "Add Task";

  document.getElementById("task-input").value = task ? task.text : "";
  document.getElementById("priority-input").value =
    task?.priority || "medium";
  document.getElementById("due-input").value =
    task?.due ? task.due.slice(0, 16) : "";

  document.getElementById("modal").classList.remove("hidden");
}

document.getElementById("add-task-btn").onclick = () => openModal(null);
document.getElementById("cancel-btn").onclick = () =>
  document.getElementById("modal").classList.add("hidden");

document.getElementById("modal").onclick = e => {
  if (e.target === document.getElementById("modal")) {
    document.getElementById("modal").classList.add("hidden");
  }
};

document.getElementById("save-btn").onclick = () => {
  const text = document.getElementById("task-input").value.trim();
  if (!text) return alert("Please enter a task description!");

  const newTask = {
    text,
    priority: document.getElementById("priority-input").value,
    due: document.getElementById("due-input").value || null,
    completed: false,
    createdAt: Date.now(),
    reminded: false
  };

  if (editingIndex !== null) {
    tasks[editingIndex] = { ...tasks[editingIndex], ...newTask };
  } else {
    tasks.push(newTask);
  }

  saveTasks();
  render();
  document.getElementById("modal").classList.add("hidden");
  editingIndex = null;
};



document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".filter-btn").forEach(b => {
      b.classList.remove("bg-indigo-600", "text-white");
      b.classList.add("bg-gray-200", "hover:bg-gray-300");
    });

    btn.classList.add("bg-indigo-600", "text-white");
    btn.classList.remove("bg-gray-200");

    filter = btn.dataset.filter;
    render();
  };
});

document.getElementById("sort-select").onchange = e => {
  sortBy = e.target.value;
  render();
};



function checkReminders() {
  tasks.forEach(task => {
    if (task.completed || task.reminded || !task.due) return;

    if (new Date(task.due) <= new Date()) {
      alert(
        `TASK DUE NOW!\n\n"${task.text}"\nDue: ${new Date(
          task.due
        ).toLocaleString()}`
      );
      task.reminded = true;
      saveTasks();
    }
  });
}
setInterval(checkReminders, 10000);
checkReminders();
render();

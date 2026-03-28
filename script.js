// ===== DOM ELEMENT REFERENCES =====
const taskInput = document.getElementById("taskInput");
const prioritySelect = document.getElementById("prioritySelect");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const filterButtons = document.querySelectorAll(".filter");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const totalCountSpan = document.getElementById("totalCount");
const activeCountSpan = document.getElementById("activeCount");
const completedCountSpan = document.getElementById("completedCount");
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const importFileInput = document.getElementById("importFileInput");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const searchInput = document.getElementById("searchInput");
const dueInput = document.getElementById("dueInput");
const reminderSelect = document.getElementById("reminderSelect");
const enableRemindersBtn = document.getElementById("enableRemindersBtn");

// ===== APPLICATION STATE =====
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
tasks = tasks.map((task) => ({
  ...task,
  priority: task.priority || "medium",
  dueAt: task.dueAt || null, // ISO string or null
  reminderMinutes:
    typeof task.reminderMinutes === "number" ? task.reminderMinutes : 0, // default: at due time
  reminded: Boolean(task.reminded), //has this reminder fired already?
}));

let currentFilter = "all";
let searchTerm = "";
let debounceTimer = null;
let dragStartIndex = null;
let reminderIntervalId = null;

// ===== HELPER FUNCTIONS =====
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString([], {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function isOverdue(task) {
  if (!task.dueAt || task.completed) return false;
  const now = Date.now();
  const dueTime = new Date(task.dueAt).getTime();
  return now > dueTime;
}

function formatDue(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString([], {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function updateSummary() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const active = tasks.filter((task) => !task.completed).length;

  totalCountSpan.textContent = `Total: ${total}`;
  activeCountSpan.textContent = `Active: ${active}`;
  completedCountSpan.textContent = `Completed: ${completed}`;
}

function setDraggingEnabled(enabled) {
  document.querySelectorAll(".task-item").forEach((li) => {
    li.setAttribute("draggable", enabled ? "true" : "false");
  });
}

function highlightMatch(text, searchTerm) {
  if (!searchTerm) return escapeHtml(text);

  const lowerText = text.toLowerCase();
  const lowerSearch = searchTerm.toLowerCase();

  const startIndex = lowerText.indexOf(lowerSearch);
  if (startIndex === -1) {
    return escapeHtml(text);
  }

  const endIndex = startIndex + searchTerm.length;

  const before = escapeHtml(text.slice(0, startIndex));
  const match = escapeHtml(text.slice(startIndex, endIndex));
  const after = escapeHtml(text.slice(endIndex));

  return `${before}<mark>${match}</mark>${after}`;
}

function reorderTasks(fromIndex, toIndex) {
  const item = tasks.splice(fromIndex, 1)[0];
  tasks.splice(toIndex, 0, item);
}

function getNextPriority(current) {
  if (current === "low") return "medium";
  if (current === "medium") return "high";
  return "low";
}

// Start checker automatically if permission was granted
if ("Notification" in window && Notification.permission === "granted") {
  // This will be handled in the initialization section
}

// minimal HTML-escape helper for safety
function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// ===== CORE TASK FUNCTIONS =====
function addTask() {
  const text = taskInput.value.trim();
  if (text === "") return;

  const now = new Date();
  const priority = prioritySelect.value; // 'low' || 'medium' || 'high'

  const dueValue = dueInput.value; // '' or like "2025-11-30T14:30"
  let dueAt = null;
  if (dueValue) {
    const dueDate = new Date(dueValue);
    if (!isNaN(dueDate.getTime())) {
      dueAt = dueDate.toISOString();
    }
  }

  const reminderMinutes = Number(reminderSelect.value) || 0;

  tasks.push({
    text,
    completed: false,
    createdAt: now.toISOString(),
    updatedAt: null,
    priority,
    dueAt,
    reminderMinutes,
    reminded: false,
  });
  taskInput.value = "";
  prioritySelect.value = "medium"; // reset dropdown
  dueInput.value = "";
  reminderSelect.value = "0";

  saveTasks();
  renderTasks();
}

function renderTasks() {
  taskList.innerHTML = "";

  let filtered = tasks;
  if (currentFilter === "active") {
    filtered = tasks.filter((t) => !t.completed);
  } else if (currentFilter === "completed") {
    filtered = tasks.filter((t) => t.completed);
  }

  if (searchTerm !== "") {
    filtered = filtered.filter((task) =>
      task.text.toLowerCase().includes(searchTerm)
    );
  }

  filtered.forEach((task, filteredIndex) => {
    // Find the actual index in the main tasks array
    const actualIndex = tasks.findIndex((t) => t === task);

    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "completed" : ""} ${
      isOverdue(task) ? "overdue" : ""
    }`;
    li.setAttribute("draggable", "true");
    li.dataset.index = filteredIndex; // For drag & drop (uses filtered order)
    li.dataset.actualIndex = actualIndex; // For editing/toggling/deleting (uses actual array position)

    li.innerHTML = `
    <div class="task-main">
      <div class="task-top-row">
        <span class="task-text">
          ${highlightMatch(task.text, searchTerm)}
        </span>
        <span class="priority-badge priority-${
          task.priority
        }" data-index="${actualIndex}">
          ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
        </span>
      </div>
      <small class="timestamp">
        Created: ${formatDate(task.createdAt)}
        ${task.updatedAt ? `<br>Edited: ${formatDate(task.updatedAt)}` : ""}
        ${task.dueAt ? `Due ${formatDue(task.dueAt)}` : ""}
        ${
          task.dueAt && isOverdue(task) && !task.completed
            ? `<br><span class="overdue-label">Overdue</span>`
            : ""
        }
      </small>
    </div>
    <div class="task-actions">
      <button class="toggle" data-index="${actualIndex}">✔</button>
      <button class="delete" data-index="${actualIndex}">🗑</button>
    </div>
    `;

    // Drag & Drop Event Listeners
    li.addEventListener("dragstart", handleDragStart);
    li.addEventListener("dragover", handleDragOver);
    li.addEventListener("dragleave", handleDragLeave);
    li.addEventListener("drop", handleDrop);
    li.addEventListener("dragend", (e) => {
      e.currentTarget.classList.remove("dragging");
    });

    taskList.appendChild(li);
  });

  wireItemButtons();
  updateSummary();
}

function handleDragStart(e) {
  dragStartIndex = Number(e.currentTarget.dataset.index);
  e.currentTarget.classList.add("dragging");

  // Remove default ghost drag image so cursor shows properly
  const img = new Image();
  img.src = "";
  e.dataTransfer.setDragImage(img, 0, 0);
}

function handleDragOver(e) {
  e.preventDefault(); // required to allow dropping
  e.currentTarget.classList.add("drag-over");
}

function handleDragLeave(e) {
  e.currentTarget.classList.remove("drag-over");
}

function handleDrop(e) {
  e.currentTarget.classList.remove("drag-over");

  const dragEndIndex = Number(e.currentTarget.dataset.index);

  if (dragEndIndex === dragStartIndex) return;

  reorderTasks(dragStartIndex, dragEndIndex);
  saveTasks();
  renderTasks();
}

function wireItemButtons() {
  //toggle buttons
  document.querySelectorAll("button.toggle").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = Number(e.currentTarget.dataset.index);
      tasks[index].completed = !tasks[index].completed;
      saveTasks();
      renderTasks();
    });
  });

  //delete buttons
  document.querySelectorAll("button.delete").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = Number(e.currentTarget.dataset.index);
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    });
  });

  // double-click to edit task
  document.querySelectorAll(".task-item .task-text").forEach((span) => {
    span.addEventListener("dblclick", (e) => {
      startEditMode(e.currentTarget);
    });
  });

  // priority badge click: cycle priority level
  document.querySelectorAll(".priority-badge").forEach((badge) => {
    badge.addEventListener("click", (e) => {
      const index = Number(e.currentTarget.dataset.index);

      const current = tasks[index].priority || "medium";
      const next = getNextPriority(current);

      tasks[index].priority = next;
      saveTasks();
      renderTasks();
    });
  });
}

function startEditMode(span) {
  const li = span.closest("li");
  const actualIndex = Number(li.dataset.actualIndex);
  const oldText = span.textContent.trim();

  // turn off dragging for all tasks while editing
  setDraggingEnabled(false);

  // create an input element for editing
  const input = document.createElement("input");
  input.type = "text";
  input.value = oldText;
  input.className = "edit-input";

  // replace the <span> with <input>
  span.replaceWith(input);
  input.focus();

  // save changes on blur or enter key
  input.addEventListener("blur", () => finishEdit(input, actualIndex));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") finishEdit(input, actualIndex);
    if (e.key === "Escape") renderTasks(); //cancel edit
  });
}

function finishEdit(input, index) {
  const newText = input.value.trim();
  if (newText === "") {
    // prevent empty task, revert to previous render
    renderTasks();
    return;
  }

  tasks[index].text = newText;
  tasks[index].updatedAt = new Date().toISOString();
  saveTasks();
  renderTasks();
}

function startReminderChecker() {
  if (reminderIntervalId !== null) {
    console.log("Reminder checker already running");
    return; // already running
  }
  console.log("Starting reminder checker - checking every 30 seconds");
  reminderIntervalId = setInterval(checkReminders, 30000); // every 30 seconds
  checkReminders(); // Run immediately to check for existing due tasks
}

function stopReminderChecker() {
  if (reminderIntervalId !== null) {
    console.log("Stopping reminder checker");
    clearInterval(reminderIntervalId);
    reminderIntervalId = null;
  } else {
    console.log("Reminder checker is not running");
  }
}

function checkReminders() {
  const now = Date.now();
  console.log(`Checking reminders at ${new Date(now).toLocaleTimeString()}`);

  let changed = false;
  let checkedCount = 0;

  tasks.forEach((task, index) => {
    if (!task.dueAt || task.completed) return;
    checkedCount++;

    const dueTime = new Date(task.dueAt).getTime();
    const offset = (task.reminderMinutes || 0) * 60_000;
    const reminderTime = dueTime - offset;

    console.log(
      `Task: ${task.text}, Due: ${new Date(
        dueTime
      ).toLocaleString()}, Reminder: ${new Date(
        reminderTime
      ).toLocaleString()}, Already reminded: ${task.reminded}`
    );

    if (!task.reminded && now >= reminderTime) {
      console.log(`Triggering reminder for: ${task.text}`);
      showTaskNotification(task, index);
      task.reminded = true;
      changed = true;
    }
  });

  console.log(`Checked ${checkedCount} tasks for reminders`);

  if (changed) {
    saveTasks();
    renderTasks(); // update overdue states, etc.
  }
}

function showTaskNotification(task, index) {
  const title = "Task Reminder";
  const bodyParts = [];

  bodyParts.push(task.text);

  if (task.dueAt) {
    bodyParts.push(`Due: ${formatDue(task.dueAt)}`);
  }

  if (task.priority) {
    bodyParts.push(`Priority: ${task.priority}`);
  }

  const body = bodyParts.join(" • ");

  console.log(`Attempting to show notification: "${title}" - "${body}"`);
  console.log(`Notification support: ${"Notification" in window}`);
  console.log(`Notification permission: ${Notification?.permission}`);

  if ("Notification" in window && Notification.permission === "granted") {
    console.log("Creating browser notification...");
    const notification = new Notification(title, {
      body,
      tag: `task-${index}`, // grouping
      icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⏰</text></svg>",
      requireInteraction: true, // Keep notification visible until user interacts
    });

    notification.onclick = () => {
      console.log("Notification clicked");
      window.focus(); // Bring the app to focus
      notification.close();
    };

    console.log("Browser notification created successfully");
  } else {
    console.log("Using fallback alert notification");
    //Fallback if notifications are not available
    alert(`${title}\n\n${body}`);
  }
}

// ===== THEME INITIALIZATION =====
const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
  document.body.classList.add("dark");
} else {
  document.body.classList.remove("dark");
}

themeToggleBtn.textContent = document.body.classList.contains("dark")
  ? "Light Mode"
  : "Dark Mode";

// ===== EVENT LISTENERS =====
// Task management
addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

// Filtering
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    button.classList.add("active");

    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

// Search
searchInput.addEventListener("input", (e) => {
  const value = e.target.value.trim().toLowerCase();

  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  debounceTimer = setTimeout(() => {
    searchTerm = value;
    renderTasks();
  }, 600);
});

// Theme toggle
themeToggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// Import/Export
exportBtn.addEventListener("click", () => {
  const json = JSON.stringify(tasks, null, 2);

  const blob = new Blob([json], { type: "application/json" });

  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "tasks.json";
  a.click();

  URL.revokeObjectURL(url);
});

importBtn.addEventListener("click", () => {
  importFileInput.click();
});

importFileInput.addEventListener("change", () => {
  const file = importFileInput.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = (e) => {
    try {
      const importedTasks = JSON.parse(e.target.result);

      if (!Array.isArray(importedTasks)) {
        alert("Invalid file format: JSON must be an array of tasks.");
        return;
      }

      tasks = importedTasks;
      saveTasks();
      renderTasks();
      alert("Tasks imported successfully!");
    } catch (err) {
      alert("Error reading JSON: " + err.message);
    }
  };

  reader.readAsText(file);
});

// Enable/Disable Reminders
enableRemindersBtn.addEventListener("click", async () => {
  if (!("Notification" in window)) {
    alert("Your browser does not support notifications.");
    return;
  }

  // Check if reminders are currently enabled
  const isEnabled = reminderIntervalId !== null;

  if (isEnabled) {
    // Disable reminders
    stopReminderChecker();
    enableRemindersBtn.textContent = "Enable Reminders";
    enableRemindersBtn.classList.remove("enabled");
    console.log("Reminders disabled by user");
  } else {
    // Enable reminders
    if (Notification.permission === "granted") {
      startReminderChecker();
      enableRemindersBtn.textContent = "Disable Reminders";
      enableRemindersBtn.classList.add("enabled");
      console.log("Reminders enabled by user");
    } else {
      // Request permission first
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        startReminderChecker();
        enableRemindersBtn.textContent = "Disable Reminders";
        enableRemindersBtn.classList.add("enabled");
        console.log("Reminders enabled after permission granted");
      } else {
        alert(
          "Notifications were blocked. You can enable them in your browser settings."
        );
      }
    }
  }
});

// ===== INITIALIZE APPLICATION =====
renderTasks();

// Start reminder checker if notifications are already permitted
if ("Notification" in window && Notification.permission === "granted") {
  console.log("Auto-starting reminder checker - notifications permitted");
  startReminderChecker();
  // Update button to show current state
  if (enableRemindersBtn) {
    enableRemindersBtn.textContent = "Disable Reminders";
    enableRemindersBtn.classList.add("enabled");
  }
} else {
  // Ensure button shows enable state if reminders aren't auto-started
  if (enableRemindersBtn) {
    enableRemindersBtn.textContent = "Enable Reminders";
    enableRemindersBtn.classList.remove("enabled");
  }
}

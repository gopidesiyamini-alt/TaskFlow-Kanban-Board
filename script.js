let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("tasks")) || [];

    if (!Array.isArray(tasks)) {
        tasks = [];
    }
} catch (error) {
    tasks = [];
}

const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const searchInput = document.getElementById("searchInput");
const importTasksBtn = document.getElementById("importTasks");
const importMessage = document.getElementById("importMessage");
const clearBoardBtn = document.getElementById("clearBoard");
const boardStatus = document.getElementById("boardStatus");

function saveTasks() {
    try {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    } catch (error) {
        importMessage.textContent = "Your browser could not save the board. Check available storage and try again.";
    }
}

function render() {

    document.getElementById("todo").innerHTML = "";
    document.getElementById("doing").innerHTML = "";
    document.getElementById("done").innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchText)
    );

    filteredTasks.forEach(task => {

        const card = document.createElement("div");
        card.className = "task-card";
        card.draggable = true;
        card.dataset.id = task.id;
        card.setAttribute("aria-label", `${task.title}, ${task.priority} priority`);

        const title = document.createElement("h3");
        title.textContent = task.title;

        const priority = document.createElement("span");
        priority.className = "priority " + task.priority;
        priority.textContent = task.priority + " priority";

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const moveBtn = document.createElement("button");

        if (task.status === "todo") {
            moveBtn.textContent = "Move to Doing";
            moveBtn.dataset.action = "doing";
        } else if (task.status === "doing") {
            moveBtn.textContent = "Move to Done";
            moveBtn.dataset.action = "done";
        } else {
            moveBtn.textContent = "Move to To Do";
            moveBtn.dataset.action = "todo";
        }

        moveBtn.dataset.id = task.id;
        moveBtn.setAttribute("aria-label", `${moveBtn.textContent}: ${task.title}`);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.dataset.action = "delete";
        deleteBtn.dataset.id = task.id;
        deleteBtn.setAttribute("aria-label", `Delete ${task.title}`);

        actions.appendChild(moveBtn);
        actions.appendChild(deleteBtn);

        card.appendChild(title);
        card.appendChild(priority);
        card.appendChild(actions);

        document.getElementById(task.status).appendChild(card);

    });
}

const board = document.querySelector(".board");

board.addEventListener("dragstart", function(event) {
    const card = event.target.closest(".task-card");
    if (!card) return;
    event.dataTransfer.setData("text/plain", card.dataset.id);
    event.dataTransfer.effectAllowed = "move";
    card.classList.add("is-dragging");
});

board.addEventListener("dragend", function(event) {
    const card = event.target.closest(".task-card");
    if (card) card.classList.remove("is-dragging");
    board.querySelectorAll(".column.is-drag-over").forEach(column => column.classList.remove("is-drag-over"));
});

board.addEventListener("dragover", function(event) {
    const column = event.target.closest(".column");
    if (!column) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    column.classList.add("is-drag-over");
});

board.addEventListener("dragleave", function(event) {
    const column = event.target.closest(".column");
    if (column && !column.contains(event.relatedTarget)) column.classList.remove("is-drag-over");
});

board.addEventListener("drop", function(event) {
    const column = event.target.closest(".column");
    if (!column) return;
    event.preventDefault();
    column.classList.remove("is-drag-over");
    const task = tasks.find(item => item.id === event.dataTransfer.getData("text/plain"));
    const status = column.dataset.status;
    if (!task || task.status === status) return;
    task.status = status;
    saveTasks();
    render();
    boardStatus.textContent = `${task.title} moved to ${column.querySelector("h2").textContent}.`;
});

function addTask() {

    const title = taskInput.value.trim();

    if (title === "") {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        id: Date.now().toString(),
        title: title,
        priority: priorityInput.value,
        status: "todo"
    };

    tasks.push(newTask);

    saveTasks();
    render();

    taskInput.value = "";
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addTask();
    }
});

board.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "delete") {

        tasks = tasks.filter(task => task.id !== id);

    } else {

        const task = tasks.find(task => task.id === id);

        if (task) {
            task.status = action;
        }

    }

    saveTasks();
    render();

    if (action !== "delete") {
        boardStatus.textContent = `Task moved to ${document.querySelector(`[data-status="${action}"] h2`).textContent}.`;
    }

});

searchInput.addEventListener("input", function() {
    render();
});

async function importSampleTasks() {

    importTasksBtn.disabled = true;
    importTasksBtn.textContent = "Importing...";
    importMessage.textContent = "";

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        const newTasks = data.map(item => ({
            id: "api-" + item.id + "-" + Date.now(),
            title: item.title,
            priority: "medium",
            status: item.completed ? "done" : "todo"
        }));

        tasks.push(...newTasks);

        saveTasks();
        render();

        importMessage.textContent =
            "5 sample tasks imported successfully!";

    } catch (error) {

        importMessage.textContent =
            "Unable to import tasks. Please check your internet connection.";

    } finally {

        importTasksBtn.disabled = false;
        importTasksBtn.textContent = "Import Sample Tasks";

    }
}

importTasksBtn.addEventListener("click", importSampleTasks);

clearBoardBtn.addEventListener("click", function() {

    const confirmClear = confirm("Are you sure you want to clear all tasks?");

    if (confirmClear) {

        tasks = [];

        saveTasks();
        render();

        importMessage.textContent = "Board cleared successfully!";

    }

});

render();

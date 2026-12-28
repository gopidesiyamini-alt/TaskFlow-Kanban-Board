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

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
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

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.dataset.action = "delete";
        deleteBtn.dataset.id = task.id;

        actions.appendChild(moveBtn);
        actions.appendChild(deleteBtn);

        card.appendChild(title);
        card.appendChild(priority);
        card.appendChild(actions);

        document.getElementById(task.status).appendChild(card);

    });
}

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

document.querySelector(".board").addEventListener("click", function(event) {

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
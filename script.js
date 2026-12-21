let tasks = [
    {
        id: 1,
        title: "Design Homepage",
        priority: "High",
        status: "todo"
    },
    {
        id: 2,
        title: "Develop Login Page",
        priority: "Medium",
        status: "doing"
    },
    {
        id: 3,
        title: "Complete Documentation",
        priority: "Low",
        status: "done"
    }
];

function render() {

    let statuses = ["todo", "doing", "done"];

    statuses.forEach(status => {
        document.getElementById(status).innerHTML = "";
    });

    tasks.forEach(task => {

        let card = document.createElement("div");

        card.className = "task-card";

        card.innerHTML = `
            <h3>${task.title}</h3>
            <p>Priority: ${task.priority}</p>

            <button data-action="left" data-id="${task.id}">←</button>
            <button data-action="right" data-id="${task.id}">→</button>
            <button data-action="delete" data-id="${task.id}">Delete</button>
        `;

        document.getElementById(task.status).appendChild(card);

    });

    statuses.forEach(status => {

        let count = tasks.filter(task => task.status === status).length;

        document.getElementById(status + "-count").textContent = count;

    });
}
document.getElementById("addTask").addEventListener("click", function() {

    let title = document.getElementById("taskInput").value.trim();

    let priority = document.getElementById("priority").value;

    if (title === "") {
        alert("Please enter a task title");
        return;
    }

    tasks.push({
        id: Date.now(),
        title: title,
        priority: priority,
        status: "todo"
    });

    document.getElementById("taskInput").value = "";

    render();

});

let statuses = ["todo", "doing", "done"];

document.getElementById("board").addEventListener("click", function(event) {

    let button = event.target.closest("button");

    if (!button) return;

    let id = Number(button.dataset.id);

    let action = button.dataset.action;

    let task = tasks.find(task => task.id === id);

    if (!task) return;

    if (action === "left") {

        let index = statuses.indexOf(task.status);

        if (index > 0) {
            task.status = statuses[index - 1];
        }

    }

    if (action === "right") {

        let index = statuses.indexOf(task.status);

        if (index < statuses.length - 1) {
            task.status = statuses[index + 1];
        }

    }

    if (action === "delete") {

        if (confirm("Are you sure you want to delete this task?")) {

            tasks = tasks.filter(task => task.id !== id);

        }

    }

    render();

});

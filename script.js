let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";
let searchText = "";


const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");

const prioritySelect = document.getElementById("priority");

const dueDateInput = document.getElementById("dueDate");

const totalTasks = document.getElementById("totalTasks");

const completedTasks = document.getElementById("completedTasks");

const remainingTasks = document.getElementById("remainingTasks");

const progressBar = document.getElementById("progressBar");

const notifyBtn = document.getElementById("notifyBtn");

const themeBtn = document.getElementById("themeBtn");

function updateStats(){

let total = tasks.length;


let completed = tasks.filter(
task => task.completed
).length;


let remaining = total - completed;



totalTasks.innerText = total;

completedTasks.innerText = completed;

remainingTasks.innerText = remaining;



let percentage = 0;


if(total > 0){

percentage = (completed / total) * 100;

}


progressBar.style.width = percentage + "%";

}

function getPriorityValue(priority){

    if(priority === "high") return 3;

    if(priority === "medium") return 2;

    return 1;

}

function isOverdue(task){

    if(!task.dueDate || task.completed){
        return false;
    }


    let today = new Date();

    let deadline = new Date(task.dueDate);


    return deadline < today;

}



// Save tasks to browser storage

function saveTasks(){

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

}



// Display tasks

function renderTasks(){

    taskList.innerHTML = "";


    let filteredTasks = tasks

.filter(task => {

    return task.text
    .toLowerCase()
    .includes(searchText.toLowerCase());

})


.filter(task => {


    if(currentFilter === "active"){
        return !task.completed;
    }


    if(currentFilter === "completed"){
        return task.completed;
    }


    return true;

});



    filteredTasks.forEach(task => {


        let li = document.createElement("li");

        li.draggable = true;


        li.dataset.id = task.id;

        li.classList.add(task.priority);

        if(isOverdue(task)){

    li.classList.add("overdue");


}


        li.classList.add("task-item");


        li.innerHTML = `

        <span class="task-text ${task.completed ? "completed" : ""}">
    ${task.text}

    ${task.dueDate ? 
`<small>Due: ${task.dueDate}</small>` 
: ""}

</span>

<span class="priority-badge ${task.priority}">
    ${(task.priority || "low").toUpperCase()}
</span>


        <div>

        <button class="edit">
            Edit
        </button>


        <button class="delete">
            Delete
        </button>

        </div>

        `;


        taskList.appendChild(li);


    });

    updateStats(); 


}




// Add new task

addBtn.addEventListener("click",()=>{


    let text = taskInput.value.trim();


    if(text === ""){
        return;
    }



    let newTask = {

        id: Date.now(),

        text:text,

        completed:false,

        priority: prioritySelect.value,

        dueDate: dueDateInput.value

    };



    tasks.push(newTask);



    saveTasks();


    renderTasks();


    taskInput.value="";


});





// Task actions using Event Delegation

taskList.addEventListener("click",(e)=>{

    let li = e.target.closest("li");

    if(!li) return;


    let id = li.dataset.id;


    let task = tasks.find(
        task => task.id == id
    );


    // Delete task
    if(e.target.classList.contains("delete")){

        tasks = tasks.filter(
            task => task.id != id
        );

        saveTasks();
        renderTasks();
        return;

    }



    // Edit task
    if(e.target.classList.contains("edit")){

        let span = li.querySelector(".task-text");

        let input = document.createElement("input");

        input.value = task.text;


        span.replaceWith(input);


        e.target.innerText = "Save";

        e.target.classList.remove("edit");

        e.target.classList.add("save");

        return;

    }



    // Save edited task
    if(e.target.classList.contains("save")){

        let input = li.querySelector("input");


        task.text = input.value;


        saveTasks();

        renderTasks();

        return;

    }



    // Complete task
    if(e.target.classList.contains("task-text")){

        task.completed = !task.completed;

        saveTasks();

        renderTasks();

        return;

    }

});





// Filter buttons

document.querySelectorAll(".filters button")
.forEach(button=>{


    button.addEventListener("click",()=>{


        currentFilter = button.dataset.filter;


        renderTasks();


    });


});

let draggedTask = null;


// When dragging starts

taskList.addEventListener("dragstart",(e)=>{

    if(e.target.classList.contains("task-item")){

        draggedTask = e.target;

    }

});



// Allow dropping

taskList.addEventListener("dragover",(e)=>{

    e.preventDefault();

});



// When dropped

taskList.addEventListener("drop",(e)=>{

    e.preventDefault();


    let targetTask = e.target.closest(".task-item");


    if(!targetTask || targetTask === draggedTask){
        return;
    }



    let draggedId = Number(draggedTask.dataset.id);

    let targetId = Number(targetTask.dataset.id);



    let draggedIndex = tasks.findIndex(
        task => task.id === draggedId
    );


    let targetIndex = tasks.findIndex(
        task => task.id === targetId
    );



    let movedTask = tasks.splice(draggedIndex,1)[0];


    tasks.splice(targetIndex,0,movedTask);



    saveTasks();


    renderTasks();


});

searchInput.addEventListener("input",()=>{

    searchText = searchInput.value;

    renderTasks();

});

notifyBtn.addEventListener("click",()=>{

    Notification.requestPermission();

});

function checkReminders(){

    if(Notification.permission !== "granted"){
        return;
    }


    tasks.forEach(task=>{


        if(isOverdue(task)){


            new Notification("Task Overdue 🔴",{

                body: task.text

            });


        }


    });

}

setInterval(checkReminders,60000);

themeBtn.addEventListener("click",()=>{

    document.body.classList.toggle("light-mode");


    if(document.body.classList.contains("light-mode")){

        localStorage.setItem("theme","light");

    }
    else{

        localStorage.setItem("theme","dark");

    }

});



// Load saved tasks when opening website

renderTasks();
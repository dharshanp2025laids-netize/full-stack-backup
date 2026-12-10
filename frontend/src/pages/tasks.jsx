
import { useEffect, useState } from "react";
import API from "../component/api";

function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [assignedTo, setAssignedTo] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const config = {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    };

    // GET USERS
    const getUsers = async () => {
        try {
            const res = await API.get("/api/users/getusers", config);
            setUsers(res.data.data);
        } catch (error) {
            console.log(error.response?.data || error.message);
        }
    };

    // GET TASKS
    const getTasks = async () => {
        try {
            const res = await API.get("/api/tasks/gettasks", config);
            setTasks(res.data.data);
        } catch (error) {
            console.log(error.response?.data || error.message);
        }
    };

    useEffect(() => {
        getUsers();
        getTasks();
    }, []);

    // CREATE TASK
    const createTask = async (e) => {
        e.preventDefault();

        try {
            await API.post("/api/tasks/createtask", {
                title,
                description,
                assignedTo,
                startDate,
                endDate
            }, config);

            alert("Task assigned successfully");

            setTitle("");
            setDescription("");
            setAssignedTo("");
            setStartDate("");
            setEndDate("");

            getTasks();

        } catch (error) {
            alert(error.response?.data?.message || "Task creation failed");
            console.log(error.response?.data || error.message);
        }
    };

    return (
        <div className="p-6">
            <h1 className="mb-4 text-2xl font-bold">
                Task Management
            </h1>

            <form onSubmit={createTask} className="space-y-3">

                <input
                    className="w-full border p-2"
                    placeholder="Task Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <textarea
                    className="w-full border p-2"
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                />

                <select
                    className="w-full border p-2"
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    required
                >
                    <option value="">Select User</option>

                    {users.map((user) => (
                        <option key={user._id} value={user._id}>
                            {user.name} - {user.email}
                        </option>
                    ))}
                </select>

                <label>Starting Date</label>
                <input
                    type="date"
                    className="w-full border p-2"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                />

                <label>Ending Date</label>
                <input
                    type="date"
                    min={startDate}
                    className="w-full border p-2"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                />

                <button className="bg-blue-600 p-2 text-white">
                    Create Task
                </button>
            </form>

            <h2 className="my-5 text-xl font-bold">My Tasks</h2>

            {tasks.map((task) => (
                <div key={task._id} className="mb-3 border p-4">
                    <h3 className="font-bold">{task.title}</h3>
                    <p>{task.description}</p>
                    <p>Assigned: {task.assignedTo?.name}</p>
                    <p>Status: {task.status}</p>
                    <p>Progress: {task.progress}%</p>
                </div>
            ))}
        </div>
    );
}

export default Tasks;

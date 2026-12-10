
import { useEffect, useState } from "react";
import API from "../component/api";

function Project() {
    const [projects, setProjects] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    const config = {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    };

    const getProjects = async () => {
        try {
            const res = await API.get("/api/projects", config);
            setProjects(res.data.data);
        } catch (error) {
            console.log(error.response?.data || error.message);
        }
    };

    useEffect(() => {
        getProjects();
    }, []);

    const createProject = async (e) => {
        e.preventDefault();

        try {
            await API.post("/api/projects", {
                title,
                description
            }, config);

            alert("Project created successfully!");

            setTitle("");
            setDescription("");
            getProjects();

        } catch (error) {
            alert(error.response?.data?.message || "Project creation failed");
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 p-6">

            <h1 className="mb-6 text-3xl font-bold text-slate-800">
                Project Management
            </h1>

            <form onSubmit={createProject}
                className="mb-8 space-y-4 rounded-xl bg-white p-6 shadow">

                <input
                    className="w-full rounded-lg border p-3"
                    placeholder="Project Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <textarea
                    className="w-full rounded-lg border p-3"
                    placeholder="Project Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                />

                <button className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700">
                    Create Project
                </button>
            </form>

            <h2 className="mb-4 text-xl font-bold">
                My Projects
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
                {projects.map((project) => (
                    <div key={project._id}
                        className="rounded-xl bg-white p-5 shadow">

                        <h3 className="text-lg font-bold">
                            {project.title}
                        </h3>

                        <p className="mt-2 text-gray-600">
                            {project.description}
                        </p>

                    </div>
                ))}
            </div>

        </div>
    );
}

export default Project;
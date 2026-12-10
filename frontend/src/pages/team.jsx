
import { useEffect, useState } from "react";
import API from "../component/api";

function Team() {
    const [users, setUsers] = useState([]);

    const config = {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    };

    const getUsers = async () => {
        try {
            const res = await API.get("/api/users/getusers", config);
            setUsers(res.data.data);
        } catch (error) {
            console.log(error.response?.data || error.message);
        }
    };

    useEffect(() => {
        getUsers();
    }, []);

    return (
        <div className="min-h-screen bg-slate-100 p-6">
            <h1 className="mb-6 text-3xl font-bold">
                Team Members
            </h1>

            <div className="grid gap-4 md:grid-cols-3">
                {users.map((user) => (
                    <div key={user._id}
                        className="rounded-xl bg-white p-5 shadow">

                        <h2 className="text-xl font-bold">
                            {user.name}
                        </h2>

                        <p className="text-gray-500">{user.email}</p>
                        <p>Role: {user.role}</p>
                        <p>Age: {user.age}</p>

                    </div>
                ))}
            </div>
        </div>
    );
}

export default Team;

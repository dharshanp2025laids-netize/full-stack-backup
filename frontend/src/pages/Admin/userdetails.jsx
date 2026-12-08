import { useEffect } from "react";
import API from "./adminlayout";
import { useState } from "react";

function Details() {
  const [userdata, setUserdata] = useState([]);
  const token = localStorage.getItem("token");

  const getdata = async () => {
    try {
      console.log(token);
      const response = await API.get("/api/users/getusers", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.data.success === true) {
        setUserdata(response.data.data);
      } else {
        console.log(response.data.message);
      }
    } catch (error) {
      console.error(error.response.data);
    }
  };
  useEffect(() => {
    getdata();
  }, []);
  const handledelete = async (userID) => {
    try {
      const response = await API.delete(`/api/user/delete/${userID}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.data.success === true) {
        alert("User deleted");
        getdata();
      } else {
        console.log(response.data);
      }
    } catch (error) {
      console.log(error.response.data);
    }
  };
  return (
    <>
      {userdata.length>0 ? (
        <div className="bg-amber-200 h-screen w-full">
          <h1>Admin Dashboard</h1>
          <table className="bg-white border-amber-500 m-5 border-2 w-[70%] ">
            <thead className="border-b-2 bg-gray-200">
              <tr>
                <th className="border-r-2 p-2">S.no</th>
                <th className="border-r-2 p-2">user id</th>
                <th className="border-r-2 p-2">name</th>
                <th className="border-r-2 p-2">email</th>
                <th className="border-r-2 p-2">age</th>
                <th className=" p-2">Delete</th>
              </tr>
            </thead>
            <tbody>
              {userdata.map((user, index) => (
                <tr key={user._id} className="border-b-2">
                  <td className="border-r-2 pl-3 p-1">{index + 1}</td>
                  <td className="border-r-2 pl-3 p-1">{user._id}</td>
                  <td className="border-r-2 pl-3 p-1">{user.name}</td>
                  <td className="border-r-2 pl-3 p-1">{user.email}</td>
                  <td className="border-r-2 pl-3 p-1">{user.age}</td>
                  <td>
                    <button onClick={() => handledelete(user._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div>No user data to display</div>
      )}
    </>
  );
}

export default Details;
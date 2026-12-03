import  { useEffect, useState } from 'react';
import API from '../../component/api'
function AdminDashboard() {
    const [userdata, setUserdata] = useState([]);

    useEffect(() => {

        const getdata = async () => {
        try {

            const token = localStorage.getItem("token");
            const response = await API.get("/api/users/getusers",{
            headers:{
                Authorization: `Bearer ${token}`
            }
        });
         
         if (response.data.success === true){
            setUserdata(response.data.data);

        }
        else{
            console.log(response.data.message)
        }
    }
        catch (error) {
        console.error(error.response.data);
       
        }
    };

    getdata();

    }, [])
  

    return ( 
       <div>
         <h1>Admin Dashboard</h1>

         <table>
            <thead>
                <tr>
                    <th>S.no</th>
                     <th>User ID</th>
                     <th>Name</th>
                     <th>Email</th>
                     <th>Age</th>
                 </tr>
            </thead>

            <tbody>
                {userdata.map((user, index) => (
                    <tr key={user._id}>
                         <td>{index + 1}</td>
                        <td>{user._id}</td>
                          <td>{user.name}</td>
                         <td>{user.email}</td>
                         <td>{user.age}</td>
                     </tr>
                 ))}
             </tbody>
        </table>
    </div>
     );
}   

export default AdminDashboard;
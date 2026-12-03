import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import API from '../component/api'
import { jwtDecode }from "jwt-Decode";

function Login() {

    //const [email, setEmail] = useState("")
    //const [password, setPassword] = useState("")

    const navigate = useNavigate()

    const[logindata,setLogindata] = useState({
        email:"",
        password:""
    })
    const location = useLocation()


    function handleChange(e){
        e.preventDefault();
        setLogindata({
            ...logindata,
            [e.target.name]:e.target.value
        })
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        try{
           const response = await API.post("/api/auth/login", logindata)
           if(response.data.success === true){

            localStorage.setItem("token",response.data.token)
            const decode = jwtDecode(response.data.token)
                if(decode.role == "admin"){
                    alert("login successfull")
                    navigate("./admin/dashboard"),{state:response.data.user}
                }else{
                    alert("login successfull")
                    navigate("./dashboard"),{state:response.data.user}
                }
            }
       }catch(error){
         console.log(error.response.data);
      }
    };
  return (
   <div className="min-h-screen flex items-center justify-center ">
    <div className="w-full max-w-md bg-blue p-6 rounded-x1 shadow-1g">
        <h1 className="text-2xl font-bold text-center mb-6">Login Page</h1>
          <br></br>
            <form onSubmit={handleSubmit} className="space-y-0">
              <label>email:</label>
              <input type="email" required id ="username"placeholder="Enter email" name="email" onChange={handleChange}  className="w-full border rounded-lg p-3"/>
              <br /><br />
              <label>Password:</label>
              <input type="password" required id= "password" placeholder="Enter password" name="password" onChange={handleChange} className="w-full border rounded-lg p-3" />
              <br /><br />
            <button type="submit" >Login</button>
           </form>
      </div>
     </div>
    )
}

export default Login
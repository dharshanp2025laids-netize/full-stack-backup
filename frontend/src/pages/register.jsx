import { registerschema } from "../component/component formschema/registerschema";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import API from "../component/api";

function Register(){
    const navigate = useNavigate();
    const {register, handleSubmit, formState:{errors}}=useForm({
        resolver: zodResolver(registerschema)
    })

   const onsubmitdata = async(data)=> {
    try{
    console.log(data)
     
      const response = await API.post("/api/auth/register", data);
       if(response.data.success === true){
          console.log("going to login page Register success");
        navigate("/login");
     }
    else{
        console.log(response.data)
     }
    }
    catch(error){
      console.log(error.response.data );
}
  }
  
    return (
     
        
    <form onSubmit={handleSubmit(onsubmitdata)} className="bg-blue mx-auto mt-16 flex w-full max-w-md flex-col rounded-xl bg-gray-800 p-8 shadow-lg">
        <div>
          <h1 className="text-center font-bold text-gray-500 text-5xl ">REGISTER PAGE</h1>
      <input type='text' required placeholder="Enter your username" name="username"{...register("name")}
         className="bg-white mx-auto mt-16 flex w-full max-w-md flex-col rounded-xl bg-gray-600 p-8 shadow-lg">
    </input>
      <p className="mb-1 mt-2 min-h-[1.10rem] text-xs text-red-500">{errors.name?.message}</p>
      <input type='email' required placeholder="Enter your email" name="email"{...register("email")}
            className="bg-white mx-auto mt-16 flex w-full max-w-md flex-col rounded-xl bg-gray-600 p-8 shadow-lg">
        </input>
      <p className="mb-5 mt-2 min-h-[1.10rem] text-xs text-red-500">{errors.email?.message}</p>
      <input type='password' required placeholder="Enter your password" name="passsword"{...register("password")}
            className="bg-white mx-auto mt-16 flex w-full max-w-md flex-col rounded-xl bg-gray-600 p-8 shadow-lg">
        </input>
      <p className="mb-5 mt-2 min-h-[1.10rem] text-xs text-red-500">{errors.password?.message}</p>
      <input type='number' required placeholder="Enter your age" name="age"{...register("age")}
      className="bg-white mx-auto mt-16 flex w-full max-w-md flex-col rounded-xl bg-gray-600 p-8 shadow-lg">
        </input>
      <p className="mb-5 mt-2 min-h-[1.10rem] text-xs text-red-500">{errors.age?.message}</p>
      <><button type="submit"
         className="block w-full text-gray-500 font-bold">
      submit</button></>
        </div>
    </form>
    
    
 )
}

export default Register
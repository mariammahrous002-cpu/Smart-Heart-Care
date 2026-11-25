
import { BrowserRouter,Route, Routes } from "react-router-dom";
import Blood from "./Blood";
import Reminder from "./Reminder";
import Liberarys from "./Liberarys";
import BookDoctors from "./BookDoctors";
import Register from "./Register";
import Exercises from "./Exercises";
import Food from "./Food";
import HeartSmartCare from "./SmartHeartCare";
import Login from "./Login";
import Home from "./Home"; 
import ChatBot from "./ChatBot";
import Profile from "./Profile";
import NewStudents from "./NewStudents";
import DoctorDashboard from "./DoctorDashboard";
import NeedBlood from "./NeedBlood";

function App() {
  return (
   <>
     <BrowserRouter>
      <Routes>
<Route path="/" element={<Home/>}/>
<Route path="/Login" element={<Login/>}/>
<Route path="/SmartHeartCare" element={<HeartSmartCare/>}/>
<Route path="/Blood" element={<Blood/>}/>
<Route path="/Doctors" element={<BookDoctors />}/> 
<Route path="/Exercises" element={<Exercises/>}/>
<Route path="/Food" element={<Food/>}/>
<Route path="/Reminder" element={<Reminder/>}/>
<Route path="/register" element={<Register/>}/>
<Route path="/Liberarys" element={<Liberarys/>}/>
<Route path="/diagnostics" element={<ChatBot/>}/>
<Route path="/patients" element={<NewStudents/>}/>
<Route path="/profile/:id" element={<Profile/>}/>
<Route path="/DoctorDashboard" element={<DoctorDashboard/>}/>
<Route path="/NeedBlood" element={<NeedBlood/>}/>
      </Routes>
     </BrowserRouter>
     </>
 );
}
export default App;

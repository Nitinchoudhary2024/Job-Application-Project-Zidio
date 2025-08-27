import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import JobSeekerDashboard from "./pages/JobSeekerDashboard";
import PrivateRoute from "./components/PrivateRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin" element={<PrivateRoute allowedRoles={["ADMIN"]}><AdminDashboard /></PrivateRoute>} />
      <Route path="/recruiter" element={<PrivateRoute allowedRoles={["RECRUITER"]}><RecruiterDashboard /></PrivateRoute>} />
      <Route path="/jobseeker" element={<PrivateRoute allowedRoles={["JOBSEEKER"]}><JobSeekerDashboard /></PrivateRoute>} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}

export default App;

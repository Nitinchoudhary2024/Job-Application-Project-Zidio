import { Link } from "react-router-dom";

const Header = () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const logout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <header className="bg-blue-600 text-white p-4 flex justify-between">
      <h1 className="text-xl font-bold">Job Platform</h1>
      <nav className="space-x-4">
        <Link to="/">Home</Link>
        {!token && <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>}
        {token && <>
          {role === "ADMIN" && <Link to="/admin">Dashboard</Link>}
          {role === "RECRUITER" && <Link to="/recruiter">Dashboard</Link>}
          {role === "JOBSEEKER" && <Link to="/jobseeker">Dashboard</Link>}
          <button onClick={logout}>Logout</button>
        </>}
      </nav>
    </header>
  );
};

export default Header;

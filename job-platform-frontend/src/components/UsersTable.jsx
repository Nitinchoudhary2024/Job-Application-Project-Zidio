import { useEffect, useState } from "react";
import axios from "../api/axiosInstance";
import Header from "./Header";
import Footer from "./Footer";
import UsersTable from "./UsersTable";
import JobPostsTable from "../components/JobPostsTable";
import SearchInput from "./SearchInput";
import ToastMessage from "../components/ToastMessage";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [jobPosts, setJobPosts] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const fetchUsers = async () => {
    try {
      const res = await axios.get("/admin/users");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchJobPosts = async () => {
    try {
      const res = await axios.get("/admin/jobposts");
      setJobPosts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchJobPosts();
  }, []);

  const handleSearch = async (value) => {
    setSearch(value);
    if (value.trim() === "") {
      fetchUsers();
      fetchJobPosts();
    } else {
      if (activeTab === "users") {
        const res = await axios.get("/admin/users/search/role", { params: { email: value } });
        setUsers(res.data);
      }
      if (activeTab === "jobposts") {
        const res = await axios.get("/admin/jobposts/search/loc", { params: { location: value } });
        setJobPosts(res.data);
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex flex-col flex-grow p-8">
        <h1 className="text-3xl font-bold mb-4 text-center">Admin Dashboard</h1>

        {/* Tabs */}
        <div className="flex justify-center mb-6 space-x-4">
          <button
            className={`px-4 py-2 rounded ${activeTab === "users" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
            onClick={() => setActiveTab("users")}
          >
            Users
          </button>
          <button
            className={`px-4 py-2 rounded ${activeTab === "jobposts" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
            onClick={() => setActiveTab("jobposts")}
          >
            Job Posts
          </button>
        </div>

        {/* Toast */}
        {message && <ToastMessage message={message} />}

        {/* Search */}
        <SearchInput value={search} onChange={handleSearch} placeholder={`Search ${activeTab === "users" ? "by email" : "by location"}...`} />

        {/* Tables */}
        {activeTab === "users" && <UsersTable users={users} setUsers={setUsers} setMessage={setMessage} />}
        {activeTab === "jobposts" && <JobPostsTable jobPosts={jobPosts} setJobPosts={setJobPosts} setMessage={setMessage} />}
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;

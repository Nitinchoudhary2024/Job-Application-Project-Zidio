import { useEffect, useState } from "react";
import axios from "../api/axiosInstance";
import Header from "../components/Header";
import Footer from "../components/Footer";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [jobPosts, setJobPosts] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  // Fetch all users
  const fetchUsers = async () => {
    try {
      const res = await axios.get("/admin/users");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch all job posts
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

  // Toggle user active/inactive
  const toggleUserActive = async (userId) => {
    try {
      const res = await axios.put(`/admin/users/${userId}/toggle`);
      setUsers(users.map(u => u.userId === userId ? res.data : u));
      setMessage(`User ${res.data.active ? "activated" : "deactivated"} successfully!`);
    } catch (err) {
      setMessage(err.response?.data || "Error toggling user");
    }
  };

  // Toggle job post active/inactive
  const toggleJobActive = async (jobId) => {
    try {
      const res = await axios.put(`/admin/jobposts/${jobId}/toggle`);
      setJobPosts(jobPosts.map(j => j.jobId === jobId ? res.data : j));
      setMessage(`Job post ${res.data.active ? "activated" : "deactivated"} successfully!`);
    } catch (err) {
      setMessage(err.response?.data || "Error toggling job post");
    }
  };

  // Search users
  const searchUsers = async () => {
    try {
      const res = await axios.get(`/admin/users/search/role`, { params: { email: search } });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Search job posts
  const searchJobPosts = async () => {
    try {
      const res = await axios.get(`/admin/jobposts/search/loc`, { params: { location: search } });
      setJobPosts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Trigger search
  useEffect(() => {
    if (search.trim() === "") {
      fetchUsers();
      fetchJobPosts();
    } else {
      if (activeTab === "users") searchUsers();
      if (activeTab === "jobposts") searchJobPosts();
    }
  }, [search, activeTab]);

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

        {/* Toast Message */}
        {message && <p className="text-green-600 mb-4 text-center">{message}</p>}

        {/* Search */}
        <div className="mb-4 flex justify-center">
          <input
            type="text"
            placeholder={`Search ${activeTab === "users" ? "by email" : "by location"}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="p-2 border rounded w-full max-w-md"
          />
        </div>

        {/* Users Table */}
        {activeTab === "users" && (
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-300">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 border">ID</th>
                  <th className="p-2 border">Email</th>
                  <th className="p-2 border">Role</th>
                  <th className="p-2 border">Active</th>
                  <th className="p-2 border">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.userId} className="hover:bg-gray-50">
                    <td className="p-2 border">{user.userId}</td>
                    <td className="p-2 border">{user.email}</td>
                    <td className="p-2 border">{user.role}</td>
                    <td className="p-2 border">{user.active ? "Yes" : "No"}</td>
                    <td className="p-2 border space-x-2">
                      <button
                        onClick={() => toggleUserActive(user.userId)}
                        className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                      >
                        {user.active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Job Posts Table */}
        {activeTab === "jobposts" && (
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-300">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 border">ID</th>
                  <th className="p-2 border">Title</th>
                  <th className="p-2 border">Description</th>
                  <th className="p-2 border">Location</th>
                  <th className="p-2 border">Type</th>
                  <th className="p-2 border">Active</th>
                  <th className="p-2 border">Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobPosts.map(job => (
                  <tr key={job.jobId} className="hover:bg-gray-50">
                    <td className="p-2 border">{job.jobId}</td>
                    <td className="p-2 border">{job.jobTitle}</td>
                    <td className="p-2 border">{job.jobDesc}</td>
                    <td className="p-2 border">{job.jobLocation}</td>
                    <td className="p-2 border">{job.jobType}</td>
                    <td className="p-2 border">{job.active ? "Yes" : "No"}</td>
                    <td className="p-2 border space-x-2">
                      <button
                        onClick={() => toggleJobActive(job.jobId)}
                        className={`px-3 py-1 rounded text-white ${job.active ? "bg-red-500 hover:bg-red-600" : "bg-green-500 hover:bg-green-600"}`}
                      >
                        {job.active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;

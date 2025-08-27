import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import axios from "../api/axiosInstance";
import Header from "../components/Header";
import Footer from "../components/Footer";

const jobTypes = ["JOB", "INTERNSHIP"];

const RecruiterDashboard = () => {
  const [activeTab, setActiveTab] = useState("myJobs");
  const [profile, setProfile] = useState({
    companyName: "",
    designation: "",
    industry: "",
    profileSummary: "",
    companySize: 0
  });
  const [jobs, setJobs] = useState([]);
  const [newJob, setNewJob] = useState({
    jobTitle: "",
    jobDesc: "",
    jobReqExperience: 0,
    jobLocation: "",
    jobTechStack: [],
    jobType: jobTypes[0],
    currentTech: ""
  });
  const [showModal, setShowModal] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState(null);

  const token = localStorage.getItem("token");
  const email = localStorage.getItem("email");

  const fetchProfile = async () => {
    try {
      const res = await axios.get("/api/recruiters/profile", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await axios.get("/api/recruiters/jobs", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setJobs(res.data.map(job => ({ ...job, isEditing: false, showApplications: false, applications: [] })));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchJobs();
  }, []);

  const updateProfile = async () => {
    try {
      await axios.put("/api/recruiters/profile", profile, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Profile updated!");
    } catch (err) {
      console.error(err);
      alert("Failed to update profile.");
    }
  };

  const addTech = () => {
    if (newJob.currentTech && !newJob.jobTechStack.includes(newJob.currentTech)) {
      setNewJob({
        ...newJob,
        jobTechStack: [...newJob.jobTechStack, newJob.currentTech],
        currentTech: ""
      });
    }
  };

  const createJob = async () => {
    const jobData = { ...newJob };
    delete jobData.currentTech;
    try {
      await axios.post("/api/recruiters/jobs", jobData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewJob({
        jobTitle: "",
        jobDesc: "",
        jobReqExperience: 0,
        jobLocation: "",
        jobTechStack: [],
        jobType: jobTypes[0],
        currentTech: ""
      });
      fetchJobs();
      alert("Job created successfully!");
      setActiveTab("myJobs");
    } catch (err) {
      console.error(err);
      alert("Failed to create job.");
    }
  };

  const toggleEdit = (jobId) => {
    setJobs(jobs.map(job => job.jobId === jobId ? { ...job, isEditing: !job.isEditing } : job));
  };

  const handleJobChange = (jobId, field, value) => {
    setJobs(jobs.map(job => job.jobId === jobId ? { ...job, [field]: value } : job));
  };

  const saveJob = async (job) => {
    const jobData = {
      jobTitle: job.jobTitle,
      jobDesc: job.jobDesc,
      jobLocation: job.jobLocation,
      jobReqExperience: parseInt(job.jobReqExperience) || 0,
      jobTechStack: job.jobTechStack,
      jobType: job.jobType,
      status: job.status || "ACTIVE"
    };
    try {
      await axios.put(`/jobs/${job.jobId}/update?email=${email}`, jobData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toggleEdit(job.jobId);
      fetchJobs();
      alert("Job updated!");
    } catch (err) {
      console.error(err);
      alert("Failed to update job.");
    }
  };

  // Update job status via dropdown
  const updateJobStatus = async (jobId, status) => {
    try {
      if (status === "DISABLED") {
        await axios.put(`/api/recruiters/${jobId}/disable`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        // Optional: enable endpoint or update via PUT /jobs/{jobId}/update
        await axios.put(`/jobs/${jobId}/update?email=${email}`, { status }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      fetchJobs();
    } catch (err) {
      console.error(err);
      alert("Failed to update job status");
    }
  };

  const toggleApplications = async (jobId) => {
    const job = jobs.find(j => j.jobId === jobId);
    if (!job.showApplications) {
      try {
        const res = await axios.get(`/applications/job/${jobId}/applications`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setJobs(jobs.map(j => j.jobId === jobId ? { ...j, showApplications: true, applications: res.data } : j));
      } catch (err) {
        console.error(err);
      }
    } else {
      setJobs(jobs.map(j => j.jobId === jobId ? { ...j, showApplications: false } : j));
    }
  };

  const viewApplicantProfile = (app) => {
    setSelectedApplicant(app);
    setShowModal(true);
  };
  const closeModal = () => {
    setShowModal(false);
    setSelectedApplicant(null);
  };

  const updateStatus = async (appId, status, jobId) => {
    try {
      await axios.put(`/applications/${appId}/status?status=${status}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toggleApplications(jobId);
      toggleApplications(jobId);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Header />
      <main className="p-6 flex-grow max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center">Recruiter Dashboard</h1>

        {/* Tabs */}
        <div className="flex justify-center mb-8 space-x-4">
          {["addJob", "myJobs", "profile"].map(tab => (
            <button
              key={tab}
              className={`px-4 py-2 rounded ${activeTab === tab ? "bg-blue-600 text-white" : "bg-gray-200"}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === "addJob" ? "Add Job" : tab === "myJobs" ? "My Jobs" : "Update Profile"}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className="max-w-md mx-auto space-y-4 bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4">Update Profile</h2>
            <label>Company Name</label>
            <input
              placeholder="Company Name"
              value={profile.companyName || ""}
              onChange={e => setProfile({ ...profile, companyName: e.target.value })}
              className="p-2 border rounded w-full"
            />
            <label>Designation</label>
            <input
              placeholder="Designation"
              value={profile.designation || ""}
              onChange={e => setProfile({ ...profile, designation: e.target.value })}
              className="p-2 border rounded w-full"
            />
            <label>Industry</label>
            <input
              placeholder="Industry"
              value={profile.industry || ""}
              onChange={e => setProfile({ ...profile, industry: e.target.value })}
              className="p-2 border rounded w-full"
            />
            <label>Profile Summary</label>
            <textarea
              placeholder="Profile Summary"
              value={profile.profileSummary || ""}
              onChange={e => setProfile({ ...profile, profileSummary: e.target.value })}
              className="p-2 border rounded w-full"
            />
            <label>Company Size</label>
            <input
              type="number"
              placeholder="Company Size"
              value={profile.companySize ?? ""}
              onChange={e => setProfile({ ...profile, companySize: parseInt(e.target.value) || 0 })}
              className="p-2 border rounded w-full"
            />
            <button
              onClick={updateProfile}
              className="bg-blue-600 text-white px-4 py-2 rounded w-full hover:bg-blue-700 transition"
            >
              Update Profile
            </button>
          </div>
        )}

        {/* Add Job Tab */}
        {activeTab === "addJob" && (
          <div className="max-w-md mx-auto space-y-3 bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4">Create New Job</h2>
            {/* ... Add Job Inputs (same as before) ... */}
            <label>Job Title</label>
            <input
              placeholder="Job Title"
              value={newJob.jobTitle}
              onChange={e => setNewJob({ ...newJob, jobTitle: e.target.value })}
              className="p-2 border rounded w-full"
            />
            {/* Other fields like description, location, experience, tech stack */}
            <label>Status</label>
            <select
              value={newJob.status || "ACTIVE"}
              onChange={e => setNewJob({ ...newJob, status: e.target.value })}
              className="p-2 border rounded w-full"
            >
              <option value="ACTIVE">Active</option>
              <option value="DISABLED">Disabled</option>
            </select>
            <button onClick={createJob} className="bg-green-600 text-white p-2 rounded w-full">
              Create Job
            </button>
          </div>
        )}

        {/* My Jobs Tab */}
        {activeTab === "myJobs" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {jobs.map(job => (
                <div key={job.jobId} className="bg-white p-4 rounded shadow space-y-2">
                  {job.isEditing ? (
                    <>
                      {/* Editable fields (same as earlier) */}
                      <label>Job Title</label>
                      <input
                        value={job.jobTitle}
                        onChange={e => handleJobChange(job.jobId, "jobTitle", e.target.value)}
                        className="p-2 border rounded w-full"
                      />
                      {/* Other editable fields */}
                      <label>Status</label>
                      <select
                        value={job.status || "ACTIVE"}
                        onChange={e => updateJobStatus(job.jobId, e.target.value)}
                        className="p-2 border rounded w-full"
                      >
                        <option value="ACTIVE">Active</option>
                        <option value="DISABLED">Disabled</option>
                      </select>

                      <div className="flex space-x-2">
                        <button onClick={() => saveJob(job)} className="bg-green-600 text-white px-2 py-1 rounded w-full">Save</button>
                        <button onClick={() => toggleEdit(job.jobId)} className="bg-gray-400 text-white px-2 py-1 rounded w-full">Cancel</button>
                      </div>
                    </>
                  ) : (
                    <>
                      <h3 className="text-lg font-bold">{job.jobTitle}</h3>
                      <p>{job.jobDesc}</p>
                      <p><strong>Location:</strong> {job.jobLocation}</p>
                      <p><strong>Experience:</strong> {job.jobReqExperience} yrs</p>
                      <p><strong>Tech Stack:</strong> {job.jobTechStack?.join(", ")}</p>
                      <p><strong>Type:</strong> {job.jobType}</p>
                      <p><strong>Status:</strong> {job.status || "ACTIVE"}</p>
                      <p className="text-gray-600 text-sm">{job.postedDate ? new Date(job.postedDate).toLocaleString() : "-"}</p>

                      <div className="flex flex-col space-y-2 mt-2">
                        <button onClick={() => toggleEdit(job.jobId)} className="bg-blue-600 text-white px-2 py-1 rounded w-full">Edit</button>

                        {/* Active/Disabled dropdown replaces Delete */}
                        <select
                          value={job.status || "ACTIVE"}
                          onChange={e => updateJobStatus(job.jobId, e.target.value)}
                          className="p-2 border rounded w-full"
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="DISABLED">Disabled</option>
                        </select>

                        <button onClick={() => toggleApplications(job.jobId)} className="bg-purple-600 text-white px-2 py-1 rounded w-full">
                          {job.showApplications ? "Hide Applications" : "View Applications"}
                        </button>
                      </div>

                      {/* Inline Applications (same as earlier) */}
                      {job.showApplications && job.applications.length > 0 && (
                        <div className="mt-4 space-y-2 border-t pt-2">
                          {job.applications.map(app => (
                            <div key={app.applicationId} className="bg-gray-100 p-3 rounded flex flex-col md:flex-row justify-between items-start md:items-center md:space-x-4">
                              <div>
                                <p><strong>Name:</strong> {app.jobSeekerName}</p>
                                <p><strong>Email:</strong> {app.jobSeekerEmail}</p>
                                <p><strong>Status:</strong> {app.status}</p>
                                {app.resume && (
                                  <p>
                                    <a href={app.resume} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                                      View Resume
                                    </a>
                                  </p>
                                )}
                              </div>
                              <div className="flex flex-col space-y-2">
                                <button onClick={() => viewApplicantProfile(app)} className="bg-indigo-600 text-white px-2 py-1 rounded w-full">View Profile</button>
                                <select value={app.status} onChange={e => updateStatus(app.applicationId, e.target.value, job.jobId)} className="p-1 w-full">
                                  <option value="PENDING">PENDING</option>
                                  <option value="ACCEPTED">ACCEPTED</option>
                                  <option value="REJECTED">REJECTED</option>
                                </select>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Applicant Modal (same as earlier) */}
        <AnimatePresence>
          {showModal && selectedApplicant && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-white p-6 rounded-lg max-w-md w-full relative shadow-lg"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.8 }}
              >
                <button onClick={closeModal} className="absolute top-2 right-2 text-red-500 font-bold text-xl">&times;</button>
                <h2 className="text-xl font-bold mb-2">{selectedApplicant.jobSeekerName}</h2>
                <p><strong>Email:</strong> {selectedApplicant.jobSeekerEmail}</p>
                <p><strong>Status:</strong> {selectedApplicant.status}</p>
                {selectedApplicant.resume && (
                  <p>
                    <a href={selectedApplicant.resume} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                      View Resume
                    </a>
                  </p>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
};

export default RecruiterDashboard;

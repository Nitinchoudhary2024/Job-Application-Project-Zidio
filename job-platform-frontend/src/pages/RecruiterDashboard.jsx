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
    currentTech: "",
    status: "ACTIVE"
  });
  const [showModal, setShowModal] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState(null);

  const token = localStorage.getItem("token");
  const email = localStorage.getItem("email");

  // Fetch profile
  const fetchProfile = async () => {
    try {
      const res = await axios.get("/recruiters/profile", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch jobs
  const fetchJobs = async () => {
    try {
      const res = await axios.get("/recruiters/jobs", {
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

  // Update profile
  const updateProfile = async () => {
    try {
      await axios.put("/recruiters/profile", profile, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Profile updated!");
    } catch (err) {
      console.error(err);
      alert("Failed to update profile.");
    }
  };

  // Add tech to new job
  const addTech = () => {
    if (newJob.currentTech && !newJob.jobTechStack.includes(newJob.currentTech)) {
      setNewJob({
        ...newJob,
        jobTechStack: [...newJob.jobTechStack, newJob.currentTech],
        currentTech: ""
      });
    }
  };

  // Create job
  const createJob = async () => {
    const jobData = { ...newJob };
    delete jobData.currentTech;
    try {
      await axios.post("/recruiters/jobs", jobData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewJob({
        jobTitle: "",
        jobDesc: "",
        jobReqExperience: 0,
        jobLocation: "",
        jobTechStack: [],
        jobType: jobTypes[0],
        currentTech: "",
        status: "ACTIVE"
      });
      fetchJobs();
      alert("Job created successfully!");
      setActiveTab("myJobs");
    } catch (err) {
      console.error(err);
      alert("Failed to create job.");
    }
  };

  // Toggle edit mode for a job
  const toggleEdit = (jobId) => {
    setJobs(jobs.map(job => job.jobId === jobId ? { ...job, isEditing: !job.isEditing } : job));
  };

  // Handle inline job field change
  const handleJobChange = (jobId, field, value) => {
    setJobs(jobs.map(job => job.jobId === jobId ? { ...job, [field]: value } : job));
  };

  // Save job after editing
  const saveJob = async (job) => {
    const jobData = {
      jobTitle: job.jobTitle,
      jobDesc: job.jobDesc,
      jobLocation: job.jobLocation,
      jobReqExperience: parseInt(job.jobReqExperience) || 0,
      jobTechStack: job.jobTechStack,
      jobType: job.jobType,
      status: job.status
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

  // View applications for a job (inline)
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

  // Applicant modal
  const viewApplicantProfile = (app) => {
    setSelectedApplicant(app);
    setShowModal(true);
  };
  const closeModal = () => {
    setShowModal(false);
    setSelectedApplicant(null);
  };

  // Update application status
  const updateStatus = async (appId, status, jobId) => {
    try {
      await axios.put(`/applications/${appId}/status?status=${status}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toggleApplications(jobId); // refresh inline applications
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
            <label>Job Title</label>
            <input
              placeholder="Job Title"
              value={newJob.jobTitle}
              onChange={e => setNewJob({ ...newJob, jobTitle: e.target.value })}
              className="p-2 border rounded w-full"
            />
            <label>Job Description</label>
            <textarea
              placeholder="Job Description"
              value={newJob.jobDesc}
              onChange={e => setNewJob({ ...newJob, jobDesc: e.target.value })}
              className="p-2 border rounded w-full"
            />
            <label>Experience (yrs)</label>
            <input
              type="number"
              placeholder="Experience (yrs)"
              value={newJob.jobReqExperience}
              onChange={e => setNewJob({ ...newJob, jobReqExperience: e.target.value })}
              className="p-2 border rounded w-full"
            />
            <label>Location</label>
            <input
              placeholder="Location"
              value={newJob.jobLocation}
              onChange={e => setNewJob({ ...newJob, jobLocation: e.target.value })}
              className="p-2 border rounded w-full"
            />
            <label>Add Tech Stack</label>
            <div className="flex space-x-2">
              <input
                placeholder="Add Tech"
                value={newJob.currentTech}
                onChange={e => setNewJob({ ...newJob, currentTech: e.target.value })}
                className="p-2 border rounded flex-grow"
              />
              <button onClick={addTech} className="bg-green-600 text-white p-2 rounded">
                Add
              </button>
            </div>
            <div className="text-gray-700">Tech Stack: {newJob.jobTechStack.join(", ")}</div>
            <label>Job Type</label>
            <select
              value={newJob.jobType}
              onChange={e => setNewJob({ ...newJob, jobType: e.target.value })}
              className="p-2 border rounded w-full"
            >
              {jobTypes.map(jt => (
                <option key={jt} value={jt}>{jt}</option>
              ))}
            </select>
            <label>Status</label>
            <select
              value={newJob.status}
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
                      <label>Job Title</label>
                      <input
                        value={job.jobTitle}
                        onChange={e => handleJobChange(job.jobId, "jobTitle", e.target.value)}
                        className="p-2 border rounded w-full"
                      />
                      <label>Job Description</label>
                      <textarea
                        value={job.jobDesc}
                        onChange={e => handleJobChange(job.jobId, "jobDesc", e.target.value)}
                        className="p-2 border rounded w-full"
                      />
                      <label>Location</label>
                      <input
                        value={job.jobLocation}
                        onChange={e => handleJobChange(job.jobId, "jobLocation", e.target.value)}
                        className="p-2 border rounded w-full"
                      />
                      <label>Experience (yrs)</label>
                      <input
                        type="number"
                        value={job.jobReqExperience}
                        onChange={e => handleJobChange(job.jobId, "jobReqExperience", e.target.value)}
                        className="p-2 border rounded w-full"
                      />
                      <label>Job Type</label>
                      <select
                        value={job.jobType}
                        onChange={e => handleJobChange(job.jobId, "jobType", e.target.value)}
                        className="p-2 border rounded w-full"
                      >
                        {jobTypes.map(jt => (
                          <option key={jt} value={jt}>{jt}</option>
                        ))}
                      </select>
                      <label>Tech Stack (comma separated)</label>
                      <input
                        value={job.jobTechStack.join(", ")}
                        onChange={e => handleJobChange(job.jobId, "jobTechStack", e.target.value.split(",").map(s => s.trim()))}
                        className="p-2 border rounded w-full"
                      />
                      <label>Status</label>
                      <select
                        value={job.status || "ACTIVE"}
                        onChange={e => handleJobChange(job.jobId, "status", e.target.value)}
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
                        <select
                          value={job.status || "ACTIVE"}
                          onChange={e => handleJobChange(job.jobId, "status", e.target.value)}
                          className="p-2 w-full rounded border"
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="DISABLED">Disabled</option>
                        </select>
                        <button onClick={() => toggleApplications(job.jobId)} className="bg-purple-600 text-white px-2 py-1 rounded w-full">
                          {job.showApplications ? "Hide Applications" : "View Applications"}
                        </button>
                      </div>

                      {/* Inline Applications */}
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

        {/* Applicant Modal */}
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

import { useEffect, useState } from "react";
import axios from "../api/axiosInstance";
import Header from "../components/Header";
import Footer from "../components/Footer";

const JobSeekerDashboard = () => {
  const [activeTab, setActiveTab] = useState("jobs"); // jobs | applications | profile
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [profile, setProfile] = useState({
    fullName: "",
    skills: "",
    resumeLink: "",
    experience: "",
    currentCompany: "",
    profileSummary: ""
  });
  const [message, setMessage] = useState("");
  const [searchTitle, setSearchTitle] = useState("");
  const [searchLocation, setSearchLocation] = useState("");

  // Fetch jobs (with optional search)
  const fetchJobs = async (title = "", location = "") => {
    try {
      const endpoint = title || location ? `/jobs/search?title=${title}&location=${location}` : "/jobs/all";
      const res = await axios.get(endpoint);
      setJobs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch my applications
  const fetchApplications = async () => {
    try {
      const res = await axios.get("/applications/myapplications");
      const updatedApps = res.data.map(app => ({
        ...app,
        status: app.status === "PENDING" ? "APPLIED" : app.status
      }));
      setApplications(updatedApps);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch profile
  const fetchProfile = async () => {
    try {
      const res = await axios.get("/jobSeeker/me");
      setProfile({
        fullName: res.data.fullName,
        skills: res.data.skills.join(", "),
        resumeLink: res.data.resumeLink,
        experience: res.data.experience ?? "",
        currentCompany: res.data.currentCompany ?? "",
        profileSummary: res.data.profileSummary ?? ""
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Apply to job
  const applyJob = async (jobId) => {
    try {
      await axios.post(`/applications/apply?jobPostId=${jobId}`);
      setMessage("Applied successfully!");
      fetchApplications();
    } catch (err) {
      setMessage(err.response?.data || "Already applied or error");
    }
  };

  // Withdraw application
  const withdrawApplication = async (applicationId) => {
    try {
      await axios.delete(`/applications/${applicationId}/withdraw`);
      setMessage("Application withdrawn");
      fetchApplications();
    } catch (err) {
      setMessage(err.response?.data || "Error withdrawing");
    }
  };

  // Update profile
  const updateProfile = async () => {
    try {
      await axios.put("/jobSeeker/me", {
        fullName: profile.fullName,
        skills: profile.skills.split(",").map(s => s.trim()),
        resumeLink: profile.resumeLink,
        experience: profile.experience,
        currentCompany: profile.currentCompany,
        profileSummary: profile.profileSummary
      });
      setMessage("Profile updated successfully!");
      fetchProfile(); // Refresh profile after update
    } catch (err) {
      setMessage("Error updating profile");
    }
  };

  // Fetch all initial data
  useEffect(() => {
    fetchJobs();
    fetchApplications();
    fetchProfile();
  }, []);

  // Live search effect
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchJobs(searchTitle.trim(), searchLocation.trim());
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchTitle, searchLocation]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex flex-col flex-grow p-8">
        <h1 className="text-3xl font-bold mb-4 text-center">Job Seeker Dashboard</h1>

        {/* Tabs */}
        <div className="flex justify-center mb-6 space-x-4">
          <button
            className={`px-4 py-2 rounded ${activeTab === "jobs" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
            onClick={() => setActiveTab("jobs")}
          >
            Browse Jobs
          </button>
          <button
            className={`px-4 py-2 rounded ${activeTab === "applications" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
            onClick={() => setActiveTab("applications")}
          >
            My Applications
          </button>
          <button
            className={`px-4 py-2 rounded ${activeTab === "profile" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
            onClick={() => setActiveTab("profile")}
          >
            Profile
          </button>
        </div>

        {message && <p className="text-green-600 mb-4 text-center">{message}</p>}

        {/* Browse Jobs Tab */}
        {activeTab === "jobs" && (
          <>
            <div className="flex space-x-2 mb-4 max-w-md mx-auto">
              <input
                type="text"
                placeholder="Search by Title"
                value={searchTitle}
                onChange={(e) => setSearchTitle(e.target.value)}
                className="p-2 border rounded flex-grow"
              />
              <input
                type="text"
                placeholder="Search by Location"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="p-2 border rounded flex-grow"
              />
            </div>

            <ul className="space-y-4">
              {jobs.map(job => {
                const alreadyApplied = applications.some(app => app.jobId === job.jobId);
                return (
                  <li
                    key={job.jobId}
                    className={`border p-4 rounded shadow hover:shadow-lg transition flex justify-between items-center ${
                      alreadyApplied ? "opacity-50" : ""
                    }`}
                  >
                    <div>
                      <h2 className="font-bold text-xl">{job.jobTitle}</h2>
                      <p>{job.jobDesc}</p>
                      <p className="text-sm text-gray-500">
                        {job.jobLocation} | Experience: {job.jobReqExperience} yrs | Type: {job.jobType}
                      </p>
                      <p className="text-sm text-gray-400">Posted on: {new Date(job.postedDate).toLocaleDateString()}</p>
                    </div>
                    <button
                      onClick={() => applyJob(job.jobId)}
                      disabled={alreadyApplied}
                      className={`px-4 py-2 rounded transition ${
                        alreadyApplied
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-green-600 text-white hover:bg-green-700"
                      }`}
                    >
                      {alreadyApplied ? "Already Applied" : "Apply"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        {/* My Applications Tab */}
        {activeTab === "applications" && (
          <ul className="space-y-4">
            {applications.map(app => (
              <li key={app.applicationId} className="border p-4 rounded shadow flex justify-between items-center">
                <div>
                  <h2 className="font-bold text-lg">{app.jobTitle}</h2>
                  <p>
                    Status:{" "}
                    <span
                      className={`font-semibold ${
                        app.status === "APPLIED"
                          ? "text-blue-600"
                          : app.status === "REJECTED"
                          ? "text-red-600"
                          : "text-green-600"
                      }`}
                    >
                      {app.status}
                    </span>
                  </p>
                  <p>Applied on: {new Date(app.appliedAt).toLocaleString()}</p>
                  <p>Experience: {app.experience ?? "N/A"}</p>
                  <p>Current Company: {app.currentCompany ?? "N/A"}</p>
                  <p>Profile Summary: {app.profileSummary ?? "N/A"}</p>

                  {/* Safe Resume rendering */}
                  <p>
                    {app.resume && app.resume.trim() !== "" ? (
                      <a href={app.resume} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                        View Resume
                      </a>
                    ) : (
                      <span className="text-gray-500">No resume uploaded</span>
                    )}
                  </p>
                </div>
                <button
                  onClick={() => withdrawApplication(app.applicationId)}
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
                >
                  Withdraw
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className="max-w-md mx-auto space-y-4">
            <input
              type="text"
              placeholder="Full Name"
              value={profile.fullName}
              onChange={e => setProfile({ ...profile, fullName: e.target.value })}
              className="p-2 border rounded w-full"
            />
            <input
              type="text"
              placeholder="Skills (comma separated)"
              value={profile.skills}
              onChange={e => setProfile({ ...profile, skills: e.target.value })}
              className="p-2 border rounded w-full"
            />
            <input
              type="text"
              placeholder="Resume URL"
              value={profile.resumeLink}
              onChange={e => setProfile({ ...profile, resumeLink: e.target.value })}
              className="p-2 border rounded w-full"
            />
            <input
              type="number"
              placeholder="Experience (years)"
              value={profile.experience ?? ""}
              onChange={e => setProfile({ ...profile, experience: parseInt(e.target.value) })}
              className="p-2 border rounded w-full"
            />
            <input
              type="text"
              placeholder="Current Company"
              value={profile.currentCompany ?? ""}
              onChange={e => setProfile({ ...profile, currentCompany: e.target.value })}
              className="p-2 border rounded w-full"
            />
            <textarea
              placeholder="Profile Summary"
              value={profile.profileSummary ?? ""}
              onChange={e => setProfile({ ...profile, profileSummary: e.target.value })}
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
      </main>
      <Footer />
    </div>
  );
};

export default JobSeekerDashboard;

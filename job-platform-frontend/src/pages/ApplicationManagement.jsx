import { useEffect, useState } from "react";
import axios from "../api/axiosInstance";
import Header from "../components/Header";
import Footer from "../components/Footer";

const ApplicationManagement = () => {
  const role = localStorage.getItem("role");
  const [applications, setApplications] = useState([]);

  const fetchApplications = async () => {
    const endpoint = role === "JOBSEEKER" ? "/applications/jobseeker" : "/applications/job/1"; // replace 1 with recruiter jobId if needed
    const res = await axios.get(endpoint);
    setApplications(res.data);
  };

  useEffect(() => { fetchApplications(); }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="p-8 flex-grow">
        <h1 className="text-3xl mb-4">Applications</h1>
        <ul>
          {applications.map(app => (
            <li key={app.id} className="border p-2 mb-2 flex justify-between">
              {role === "JOBSEEKER" ? `Job: ${app.jobTitle} | Status: ${app.status}` : `Applicant: ${app.jobSeekerEmail} | Status: ${app.status}`}
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </div>
  );
};

export default ApplicationManagement;

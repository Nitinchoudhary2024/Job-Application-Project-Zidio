import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "../api/axiosInstance";
import Header from "../components/Header";
import Footer from "../components/Footer";

const JobDetail = () => {
  const { id } = useParams();
  const [job, setJob] = useState({});
  const [message, setMessage] = useState("");

  const fetchJob = async () => {
    const res = await axios.get(`/jobs/${id}`);
    setJob(res.data);
  };

  const applyJob = async () => {
    try {
      await axios.post("/applications", { jobId: id });
      setMessage("Applied successfully!");
    } catch {
      setMessage("Already applied or error.");
    }
  };

  useEffect(() => { fetchJob(); }, [id]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="p-8 flex-grow">
        <h1 className="text-3xl mb-4">{job.title}</h1>
        <p className="mb-4">{job.description}</p>
        <button onClick={applyJob} className="bg-green-600 text-white p-2 rounded mb-2">Apply</button>
        {message && <p>{message}</p>}
      </main>
      <Footer />
    </div>
  );
};

export default JobDetail;

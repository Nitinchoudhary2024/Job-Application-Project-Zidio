import axios from "../api/axiosInstance";

const JobPostsTable = ({ jobPosts, setJobPosts, setMessage }) => {

  const deleteJobPost = async (id) => {
    try {
      await axios.delete(`/admin/jobposts/${id}`);
      setMessage("Job post deleted successfully!");
      setJobPosts(jobPosts.filter(j => j.jobId !== id));
    } catch (err) {
      setMessage(err.response?.data || "Error deleting job post");
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border border-gray-300">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 border">ID</th>
            <th className="p-2 border">Title</th>
            <th className="p-2 border">Description</th>
            <th className="p-2 border">Location</th>
            <th className="p-2 border">Type</th>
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
              <td className="p-2 border">
                <button
                  onClick={() => deleteJobPost(job.jobId)}
                  className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default JobPostsTable;

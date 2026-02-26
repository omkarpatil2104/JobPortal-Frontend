import { useState, useEffect } from "react";
import { Plus, Search, Edit, Trash2, X, Eye } from "lucide-react";
import httpClient from "../../Api/axios"; // Adjust the import path as needed

const JobMaster = () => {
  const [jobs, setJobs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentJob, setCurrentJob] = useState(null);
  const [formData, setFormData] = useState({
    jobTitle: "",
    company: "",
    location: "",
    experience: "",
    applyLink: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all jobs on component mount
  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setIsLoading(true);
    try {
      const response = await httpClient.get("/admin/getAllJobs");
      setJobs(response.data);
      setError(null);
    } catch (err) {
      setError("Failed to fetch jobs. Please try again.");
      console.error("Error fetching jobs:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredJobs = jobs.filter(
    (job) =>
      job.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openAddModal = () => {
    setCurrentJob(null);
    setFormData({
      jobTitle: "",
      company: "",
      location: "",
      experience: "",
      applyLink: "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (job) => {
    setCurrentJob(job);
    setFormData({
      jobTitle: job.jobTitle,
      company: job.company,
      location: job.location,
      experience: job.experience,
      applyLink: job.applyLink,
    });
    setIsModalOpen(true);
  };

  const openViewModal = (job) => {
    setCurrentJob(job);
    setIsViewModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      if (currentJob) {
        // Update existing job
        await httpClient.put(`/api/jobs/update/${currentJob.id}`, formData);
      } else {
        // Add new job
        await httpClient.post("/api/jobs/add", formData);
      }
      await fetchJobs(); // Refresh the list
      setIsModalOpen(false);
      setError(null);
    } catch (err) {
      setError(currentJob ? "Failed to update job." : "Failed to add job.");
      console.error("Error saving job:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteJob = async (id) => {
    if (window.confirm("Are you sure you want to delete this job?")) {
      setIsLoading(true);
      try {
        await httpClient.delete(`/api/jobs/delete/${id}`);
        await fetchJobs(); // Refresh the list
        setError(null);
      } catch (err) {
        setError("Failed to delete job.");
        console.error("Error deleting job:", err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 bg-gradient-to-br from-blue-50 to-white min-h-screen overflow-y-auto">
      {/* Header - Centered on small screens */}
      <div className="flex flex-col items-center md:items-start md:flex-row md:justify-between md:items-center mb-6">
        <div className="text-center md:text-left mb-4 md:mb-0">
          <h1 className="text-2xl font-extrabold text-blue-900 tracking-tight">
            💼 Job Listings
          </h1>
          <p className="text-sm text-blue-500 mt-1">
            Manage all job postings in one place
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          {/* Search */}
          <div className="relative">
            <Search
              className="absolute left-3 top-2.5 text-blue-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search jobs..."
              className="block w-full pl-10 pr-3 py-2 border border-blue-300 rounded-full shadow-sm bg-white placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {/* Add Job Button */}
          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 px-5 py-2 border border-transparent text-sm font-semibold rounded-full shadow-md text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
            disabled={isLoading}
          >
            <Plus size={18} /> Add Job
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}

      {/* Job Table */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden border border-blue-100 overflow-x-auto">
        <table className="min-w-full divide-y divide-blue-200">
          <thead className="bg-blue-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-bold text-blue-700 uppercase">
                Job Title
              </th>
              <th className="px-4 py-3 text-left text-xs font-bold text-blue-700 uppercase hidden sm:table-cell">
                Company
              </th>
              <th className="px-4 py-3 text-left text-xs font-bold text-blue-700 uppercase hidden md:table-cell">
                Location
              </th>
              <th className="px-4 py-3 text-left text-xs font-bold text-blue-700 uppercase hidden lg:table-cell">
                Experience
              </th>
              <th className="px-4 py-3 text-right text-xs font-bold text-blue-700 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-blue-100">
            {isLoading && !jobs.length ? (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  </div>
                </td>
              </tr>
            ) : filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <tr key={job.id} className="hover:bg-blue-50 transition">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-blue-900">
                      {job.jobTitle}
                    </div>
                    <a
                      href={job.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-500 hover:underline block mt-1"
                    >
                      Apply Now →
                    </a>
                    <div className="text-xs text-blue-400 mt-1 sm:hidden">
                      {job.company} • {job.location}
                    </div>
                    <div className="text-xs text-blue-400 lg:hidden mt-1">
                      Exp: {job.experience}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-blue-500 hidden sm:table-cell">
                    {job.company}
                  </td>
                  <td className="px-4 py-4 text-sm text-blue-500 hidden md:table-cell">
                    {job.location}
                  </td>
                  <td className="px-4 py-4 text-sm text-blue-500 hidden lg:table-cell">
                    {job.experience}
                  </td>
                  <td className="px-4 py-4 text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => openViewModal(job)}
                        className="text-green-600 hover:text-green-900 transition"
                        title="View Job"
                        disabled={isLoading}
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => openEditModal(job)}
                        className="text-blue-600 hover:text-blue-900 transition"
                        title="Edit Job"
                        disabled={isLoading}
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => deleteJob(job.id)}
                        className="text-red-500 hover:text-red-700 transition"
                        title="Delete Job"
                        disabled={isLoading}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="px-6 py-8 text-center text-sm text-blue-500"
                >
                  {searchTerm
                    ? "No jobs match your search criteria"
                    : "No jobs found"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blue-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full p-4 md:p-6 my-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-bold text-blue-800">
                {currentJob ? "Edit Job" : "Add New Job"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-blue-500 hover:text-blue-700"
                disabled={isLoading}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {["jobTitle", "company", "location", "experience", "applyLink"].map(
                (field, idx) => (
                <div key={idx}>
                  <label className="block text-sm font-medium text-blue-700 capitalize">
                    {field.replace(/([A-Z])/g, " $1")}
                  </label>
                  <input
                    type={field === "applyLink" ? "url" : "text"}
                    name={field}
                    value={formData[field]}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-blue-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              ))}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-md bg-gray-100 text-blue-600 hover:bg-gray-200"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-400"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {currentJob ? "Updating..." : "Adding..."}
                    </span>
                  ) : currentJob ? (
                    "Update Job"
                  ) : (
                    "Add Job"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {isViewModalOpen && currentJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blue-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full p-4 md:p-6 my-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-bold text-green-800">View Job</h3>
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="text-green-500 hover:text-green-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="mt-4 space-y-3 overflow-y-auto max-h-96">
              {Object.entries(currentJob).map(
                ([key, value], idx) =>
                  key !== "id" && (
                    <div key={idx} className="break-words">
                      <p className="text-sm font-semibold text-gray-600 capitalize">
                        {key.replace(/([A-Z])/g, " $1")}
                      </p>
                      <p className="text-base text-gray-800">
                        {value || "N/A"}
                      </p>
                    </div>
                  )
              )}
            </div>
            <div className="flex justify-end mt-5 pt-4 border-t">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="px-4 py-2 rounded-md bg-green-600 text-white hover:bg-green-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobMaster;
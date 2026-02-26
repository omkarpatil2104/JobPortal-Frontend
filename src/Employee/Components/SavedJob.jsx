import React, { useState, useEffect } from 'react';
import { FiSave, FiTrash2, FiSend, FiBriefcase, FiMapPin, FiClock } from 'react-icons/fi';
import { useNavigate, Link } from 'react-router-dom';
import SavedJobsPage from '../../Components/SavedJobPage';

const SavedJob = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Load saved jobs from localStorage
    const saved = JSON.parse(localStorage.getItem('savedJobs')) || [];
    setSavedJobs(saved);
  }, []);

  const handleRemoveJob = (jobId) => {
    const updatedSavedJobs = savedJobs.filter(job => job.id !== jobId);
    setSavedJobs(updatedSavedJobs);
    localStorage.setItem('savedJobs', JSON.stringify(updatedSavedJobs));
  };

  const JobCard = ({ job, type }) => {
    return (
      <div  style={{height:`245px`}} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow duration-300 flex flex-col h-full transform hover:-translate-y-1 transition-transform">
        <div className="p-6 flex-grow">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-semibold text-gray-800">{job.jobTitle}</h3>
              <p className="text-gray-600">{job.company}</p>
            </div>
            <button 
              onClick={() => handleRemoveJob(job.id)}
              className="text-red-400 hover:text-red-600 transition-colors duration-200"
              aria-label="Remove job"
            >
              <FiTrash2 size={20} />
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center text-gray-600">
              <FiMapPin className="mr-2" />
              <span>{job.location}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <FiBriefcase className="mr-2" />
              <span>{job.experience}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <FiClock className="mr-2" />
              <span>{job.jobType}</span>
            </div>
            {job.salary && (
              <div className="flex items-center text-gray-600">
                <span className="font-medium text-green-600">{job.salary}</span>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 pb-6 flex gap-2">
          <a
            href={job.applyLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white text-center py-2 px-4 rounded-md transition-colors duration-200 font-medium"
          >
            <FiSend className="mr-2" />
            Apply Now
          </a>
          <button
            onClick={() => handleRemoveJob(job.id)}
            className="flex-1 flex items-center justify-center bg-red-100 hover:bg-red-200 text-red-600 border border-red-200 text-center py-2 px-4 rounded-md transition-colors duration-200 font-medium"
          >
            <FiTrash2 className="mr-2" />
            Remove
          </button>
        </div>
      </div>
    );
  };

  return (

    <div>
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Your Saved Jobs
            </h1>
            <p className="mt-2 text-xl text-gray-500">
              {savedJobs.length} {savedJobs.length === 1 ? 'job' : 'jobs'} saved
            </p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="flex items-center bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors duration-200"
          >
            <FiSave className="mr-2" />
            Back to Job Portal
          </button>
        </div>

        {savedJobs.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-xl font-medium text-gray-900">No saved jobs</h3>
            <p className="mt-2 text-gray-500">Save jobs from the job portal to view them here.</p>
            <button
              onClick={() => navigate('/')}
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-lg transition-colors duration-200"
            >
              Browse Jobs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedJobs.map((job) => (
              <JobCard key={job.id} job={job} type='saved' />
            ))}
          </div>
        )}
      </div>
    </div>
    <SavedJobsPage/>
    </div>
  );
};

export default SavedJob;
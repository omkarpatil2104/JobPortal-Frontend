import React, { useState, useEffect } from "react";
import httpClient from "../Api/axios"; 
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setScrapDataCount } from "../store/authSlice";
import { FiMapPin, FiClock, FiBriefcase, FiExternalLink } from 'react-icons/fi';
import { FaBookmark } from 'react-icons/fa';

const SavedJobsPage = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const fetchSavedJobs = async () => {
    try {
      let studentID = localStorage.getItem('userId');
      const response = await httpClient.get(`/scrape-saved-jobs/${studentID}`);
      
      setSavedJobs(response.data);
      dispatch(setScrapDataCount(response.data.length));
      setLoading(false);
    } catch (err) {
      setError(err.message); 
      setLoading(false);
      console.error("Error fetching saved jobs:", err);
    }
  };

  useEffect(() => { 
    fetchSavedJobs();
  }, []);

  const handleRemoveJob = async (job) => {
    try {
      let studentID = localStorage.getItem('userId');
      await httpClient.delete(`/scrape-saved-jobs/${studentID}/${job?.id}`);
      fetchSavedJobs();
    } catch (err) {
      console.error("Error removing saved job:", err);
      alert("Failed to remove job. Please try again.");
    }
  };

  // Function to get domain name from URL
  const getDomainFromUrl = (url) => {
    try {
      if (!url) return "Apply";
      const domain = new URL(url);
      if (domain.pathname.includes("career") ||
        domain.pathname.includes("jobs") ||
        domain.hostname.includes("career")) {
        const hostParts = domain.hostname.split('.');
        if (hostParts.length >= 2) {
          const companyName = hostParts[hostParts.length - 2];
          return companyName.charAt(0).toUpperCase() + companyName.slice(1) + " Careers";
        }
      }
      return domain.hostname.replace('www.', '');
    } catch (e) {
      return "Apply";
    }
  };

  const isValidUrl = (url) => {
    if (!url) return false;
    if (url === "#") return false;
    if (!url.startsWith('http')) return false;
    if (url.includes('undefined')) return false;
    if (url.includes('null')) return false;

    try {
      new URL(url);
      return true;
    } catch (e) {
      return false;
    }
  };

  const isLikelyValidJobUrl = (url) => {
    if (!isValidUrl(url)) return false;

    try {
      const urlObj = new URL(url);
      const domain = urlObj.hostname.toLowerCase();

      if (domain.includes('naukri.com') ||
        domain.includes('linkedin.com') ||
        domain.includes('indeed.com') ||
        domain.includes('foundit.in') ||
        domain.includes('monster.com') ||
        domain.includes('shine.com') ||
        domain.includes('glassdoor.com')) {
        return true;
      }

      if (urlObj.pathname.includes('career') ||
        urlObj.pathname.includes('jobs') ||
        urlObj.pathname.includes('job-search') ||
        urlObj.pathname.includes('search-jobs')) {
        return true;
      }

      return false;
    } catch (e) {
      return false;
    }
  };

  const getButtonText = (job) => {
    if (!isValidUrl(job.applyLink) || !isLikelyValidJobUrl(job.applyLink)) {
      return "Apply";
    }

    try {
      if (job.applyLink.includes("careers") ||
        job.applyLink.includes("career") ||
        job.applyLink.includes("/jobs/")) {
        return "Apply";
      }

      const domain = getDomainFromUrl(job.applyLink);
      return domain.includes("Apply") ? "Apply" : "Apply";
    } catch (e) {
      return "Apply";
    }
  };

  const getApplyUrl = (job) => {
    if (isValidUrl(job.applyLink) && isLikelyValidJobUrl(job.applyLink)) {
      return job.applyLink;
    }
    return "#";
  };

  const JobCard = ({ job }) => {
    const [showTooltip, setShowTooltip] = useState(false);
    const [windowWidth, setWindowWidth] = useState(window.innerWidth);

    useEffect(() => {
      const handleResize = () => {
        setWindowWidth(window.innerWidth);
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
      <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 border border-gray-100 w-full max-w-sm h-[280px] flex flex-col justify-between">
        <div className="p-4 sm:p-5 flex flex-col h-full">
          {/* Top: Title + Red Save Icon */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-3">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-800 mb-1 line-clamp-2">
                {job.title || job.jobTitle}
              </h3>
              <p className="text-sm text-gray-500 mb-2">{job.company}</p>
            </div>
            <button
              onClick={() => handleRemoveJob(job)}
              className="self-end sm:self-start text-red-500 hover:text-red-600 transition-colors"
              aria-label="Remove saved job"
            >
              <FaBookmark className="text-xl" />
            </button>
          </div>

          {/* Job Meta */}
          <div className="flex flex-wrap gap-2 sm:gap-3 mb-3 text-xs text-gray-600">
            {job.location && (
              <div className="flex items-center">
                <FiMapPin className="mr-1 text-gray-400 w-[13px]" />
                <span className="line-clamp-1">{job.location}</span>
              </div>
            )}
            {job.experience && (
              <div className="flex items-center">
                <FiClock className="mr-1 text-gray-400" />
                <span>{job.experience}</span>
              </div>
            )}
            {job.salary && (
              <div className="flex items-center text-green-600 font-medium">
                <span className="mr-1">₹</span>
                <span>{job.salary}</span>
              </div>
            )}
            {job.jobType && (
              <div className="flex items-center">
                <FiBriefcase className="mr-1 text-gray-400" />
                <span>{job.jobType}</span>
              </div>
            )}
          </div>

          {/* Description */}
          {job.description && (
            <p className="text-gray-600 text-sm mb-2 line-clamp-2">{job.description}</p>
          )}

          {/* Skills */}
          {job.skills && (
            <div className="mb-2 flex flex-wrap gap-2">
              {job.skills.split(',').slice(0, 3).map((skill, idx) => (
                <span
                  key={idx}
                  className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
                >
                  {skill.trim()}
                </span>
              ))}
              {job.skills.split(',').length > 3 && (
                <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                  +{job.skills.split(',').length - 3} more
                </span>
              )}
            </div>
          )}

          {/* Spacer pushes Apply button to bottom */}
          <div className="flex-grow" />

          {/* Footer: Apply Button */}
          <div className={`flex ${windowWidth < 500 ? 'flex-col-reverse gap-3 mt-4' : 'justify-start mt-4'}`}>
  <div className="relative">
    <a
      href={getApplyUrl(job)}
      target="_blank"
      rel="noopener noreferrer"
      className="bg-blue-600 hover:bg-blue-700 text-white rounded-md px-4 py-2 text-sm font-medium inline-flex items-center transition-colors w-full sm:w-auto justify-center"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {getButtonText(job)}
      <FiExternalLink className="ml-1" size={14} />
    </a>
    {showTooltip && (
      <div className="absolute bottom-full left-0 bg-gray-800 text-white px-2 py-1 rounded text-xs whitespace-nowrap mb-2 max-w-xs overflow-hidden text-ellipsis shadow-md">
        {!isValidUrl(job.applyLink) || !isLikelyValidJobUrl(job.applyLink)
          ? 'Searching for job...'
          : job.applyLink}
        <div className="absolute top-full left-3 border-4 border-gray-800 border-t-gray-800 border-r-transparent border-b-transparent border-l-transparent"></div>
      </div>
    )}
  </div>
</div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">Loading saved jobs...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <div className="text-center">
          <svg
            className="mx-auto h-12 w-12 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <h3 className="mt-2 text-lg font-medium text-gray-900">
            Error loading saved jobs
          </h3>
          <p className="mt-1 text-gray-500">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
     

        {savedJobs.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <FiBriefcase className="text-gray-400 text-2xl" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No scraped jobs found</h3>
            <p className="mt-2 text-gray-500">Jobs you save from scraping will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedJobsPage;
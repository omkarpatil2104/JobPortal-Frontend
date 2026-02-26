import React, { useState, useEffect } from 'react';
import { FiMapPin, FiClock, FiDollarSign, FiBriefcase, FiCalendar, FiExternalLink } from 'react-icons/fi';
import { FaRegBookmark, FaBookmark } from 'react-icons/fa';
import httpClient from '../Api/axios';
import './../styles/JobList.css';

const JobCards = ({ job, studentId, type }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [linkError, setLinkError] = useState(false);
  const [directUrl, setDirectUrl] = useState('');
  const [checkedLink, setCheckedLink] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  // Check if company name or job title is null/empty
  const shouldDisplayCard = job.company && job.jobTitle;

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Check if job is already saved when component mounts
  useEffect(() => {
    if (!shouldDisplayCard) return; // Don't check if card shouldn't be displayed

    const checkIfSaved = async () => {
      try {
        // Get the correct ID (studentId from props or localStorage)
        const id = studentId || localStorage.getItem('studentId') || localStorage.getItem('employeeId');
        if (!id) return;
        
        // Check if this job is already saved
        const response = await httpClient.get(`/saved-jobs/${id}`);
        if (response.data && Array.isArray(response.data)) {
          const saved = response.data.some(savedJob => 
            savedJob.jobTitle === job.jobTitle && 
            savedJob.company === job.company
          );
          setIsSaved(saved);
        }
      } catch (error) {
        console.error('Error checking saved status:', error);
      }
    };
    
    checkIfSaved();
  }, [job, studentId, shouldDisplayCard]);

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

  useEffect(() => {
    if (!shouldDisplayCard) return; // Don't generate URLs if card shouldn't be displayed

    const generateDirectUrl = () => {
      if (!job.platform) return '';

      const jobTitle = job.jobTitle || 'java developer';
      const location = job.location ? job.location.split(',')[0] : 'pune';

      const query = encodeURIComponent(jobTitle);
      const locationQuery = encodeURIComponent(location);
      const companyQuery = encodeURIComponent(job.company || '');

      switch (job.platform) {
        case 'Naukri':
          return "https://www.naukri.com/" + jobTitle.toLowerCase().replace(/\s+/g, '-') + "-jobs-in-" + location.toLowerCase();
        case 'LinkedIn':
          return "https://www.linkedin.com/jobs/search/?keywords=" + query + "&location=" + locationQuery + (job.company ? "&company=" + companyQuery : '');
        case 'Indeed':
          return "https://in.indeed.com/jobs?q=" + query + (job.company ? "+" + companyQuery : '') + "&l=" + locationQuery;
        case 'Monster/Foundit':
          return "https://www.foundit.in/srp/results?query=" + query + (job.company ? "+" + companyQuery : '') + "&locations=" + locationQuery;
        case 'Shine':
          return "https://www.shine.com/job-search/" + jobTitle.toLowerCase().replace(/\s+/g, '-') + "-jobs-in-" + location.toLowerCase();
        case 'Glassdoor':
          return "https://www.glassdoor.co.in/Job/" + location.toLowerCase() + "-" + jobTitle.toLowerCase().replace(/\s+/g, '-') + "-jobs-SRCH_IL.0," + location.length + "_KO" + (location.length + 1) + "," + (location.length + 1 + jobTitle.length) + ".htm";
        case 'Company Website':
          if (job.company) {
            const companySlug = job.company.toLowerCase().replace(/\s+/g, '');
            return "https://www." + companySlug + ".com/careers/search?q=" + query;
          }
          return "https://www.google.com/search?q=" + companyQuery + "+careers+" + query + "+jobs";
        default:
          return "https://www.google.com/search?q=" + query + "+" + companyQuery + "+jobs+in+" + locationQuery;
      }
    };

    setDirectUrl(generateDirectUrl());
  }, [job.platform, job.jobTitle, job.location, job.company, shouldDisplayCard]);

  const createCompanyCareerUrl = () => {
    if (!job.company) return null;

    const company = job.company.toLowerCase();
    const jobTitle = encodeURIComponent(job.jobTitle || '');

    if (company.includes('tcs') || company.includes('tata consultancy')) {
      return "https://www.tcs.com/careers/search-jobs?keyword=" + jobTitle;
    } else if (company.includes('infosys')) {
      return "https://career.infosys.com/joblist?keyword=" + jobTitle;
    } else if (company.includes('wipro')) {
      return "https://careers.wipro.com/careers-home/jobs?keywords=" + jobTitle;
    } else if (company.includes('cognizant')) {
      return "https://careers.cognizant.com/global/en/search-results?keywords=" + jobTitle;
    } else if (company.includes('accenture')) {
      return "https://www.accenture.com/in-en/careers/jobsearch?keyword=" + jobTitle;
    } else if (company.includes('capgemini')) {
      return "https://www.capgemini.com/in-en/careers/job-search/?search_term=" + jobTitle;
    } else if (company.includes('hcl')) {
      return "https://www.hcltech.com/careers/search-jobs?search=" + jobTitle;
    } else if (company.includes('tech mahindra')) {
      return "https://careers.techmahindra.com/job-search.aspx?keyword=" + jobTitle;
    }

    return null;
  };

  const createFallbackUrl = () => {
    const companyCareerUrl = createCompanyCareerUrl();
    if (companyCareerUrl) return companyCareerUrl;

    if (directUrl) return directUrl;

    const query = encodeURIComponent(job.jobTitle + " " + job.company + " job apply");
    return "https://www.google.com/search?q=" + query;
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

      if (job.company) {
        const companyName = job.company.toLowerCase().replace(/\s+/g, '');
        if (domain.includes(companyName)) {
          return true;
        }
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  const handleApplyClick = (e) => {
    if (linkError || !isValidUrl(job.applyLink) || !isLikelyValidJobUrl(job.applyLink)) {
      window.open(createFallbackUrl(), '_blank');
      e.preventDefault();
      return false;
    }

    setCheckedLink(true);
    return true;
  };

  const getButtonText = () => {
    if (linkError || !isValidUrl(job.applyLink) || !isLikelyValidJobUrl(job.applyLink)) {
      const companyCareerUrl = createCompanyCareerUrl();
      if (companyCareerUrl) {
        return "Apply";
      }

      return job.platform ? "Search" : "Find Job";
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

  const getApplyUrl = () => {
    if (isValidUrl(job.applyLink) && isLikelyValidJobUrl(job.applyLink)) {
      return job.applyLink;
    }

    return createFallbackUrl();
  };

  const handleSaveJob = async (e) => {

    e.preventDefault();
    e.stopPropagation();
    
    // Get the correct ID (studentId from props or localStorage)
    const id = localStorage.getItem('userId');

    console.log(id);
    
    
    if (!id) {
      alert('Please log in to save jobs');
      return;
    }
    
    if (isSaving) return;

    setIsSaving(true);

    let obj = {...job};
    delete obj?.id;

    try {
      const response = await httpClient.post(`/scrape-saved-jobs/${id}`, obj
        // {
        // id: 0, 
        // jobTitle: job.jobTitle,
        // company: job.company,
        // location: job.location,
        // experience: job.experience,
        // applyLink: job.applyLink,
        // platform: job.platform || 'Unknown'
        // }
    );

      if (response.status === 200 || response.status === 201) {
        setIsSaved(true);
      }
    } catch (error) {
      console.error('Error saving job:', error);
      alert('Failed to save job. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Don't render the card if company name or job title is null/empty
  if (!shouldDisplayCard) {
    return null;
  }

  return (
    <div  className="bg-white rounded-xl h-[245px] shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 border border-gray-100 w-full max-w-sm h-[280px] flex flex-col justify-between">
      <div className="p-4 sm:p-5 flex flex-col h-full">
        {/* Top: Title + Save */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-3">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-800 mb-1 line-clamp-2">{job.jobTitle}</h3>
            <p className="text-sm text-gray-500 mb-2">{job.company}</p>
          </div>

          
          <button
            onClick={handleSaveJob}
            className={`self-end sm:self-start text-gray-400 hover:text-red-500 transition-colors ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
            aria-label={isSaved ? 'Job saved' : 'Save job'}
            disabled={isSaving}
          >
            {isSaving ? (
              <span className="text-xl animate-pulse">...</span>
            ) : isSaved ? (
              <FaBookmark className="text-red-500 text-xl" />
            ) : (
              <FaRegBookmark className="text-xl" />
            )}
          </button>


        </div>

        {/* Job Meta */}
        <div className="flex flex-wrap gap-2 sm:gap-3 mb-3 text-xs text-gray-600">
          {job.location && (
            <div className="flex items-center">
              <FiMapPin className="mr-1  text-gray-400 w-[13px]" />
              {job.location}
            </div>
          )}
          {job.experience && (
            <div className="flex items-center">
              <FiClock className="mr-1 text-gray-400" />
              {job.experience}
            </div>
          )}
          {job.salary && (
            <div className="flex items-center text-green-600 font-medium">
              <FiDollarSign className="mr-1 text-green-500" />
              {job.salary}
            </div>
          )}
          {job.jobType && (
            <div className="flex items-center">
              <FiBriefcase className="mr-1 text-gray-400" />
              {job.jobType}
            </div>
          )}
          {job.postedDate && (
            <div className="flex items-center">
              <FiCalendar className="mr-1 text-gray-400" />
              {job.postedDate}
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
            {job.skills.split(',').map((skill, idx) => (
              <span
                key={idx}
                className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
              >
                {skill.trim()}
              </span>
            ))}
          </div>
        )}

        {/* Spacer pushes Apply button to bottom */}
        <div className="flex-grow" />

        {/* Footer: Platform + Apply Button */}
        <div
          className={`flex ${windowWidth < 500
            ? 'flex-col-reverse gap-3 mt-4'
            : 'justify-between items-center mt-4'
            }`}
        >
          {/* <span className="text-xs text-gray-500">Posted on {job?.platform || 'other'}</span> */}

          <div className="relative">
            <a
              href={getApplyUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-md px-4 py-2 text-sm font-medium inline-flex items-center transition-colors w-full sm:w-auto justify-center"
              onClick={handleApplyClick}
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
            >
              {getButtonText()}
              <FiExternalLink className="ml-1" size={14} />
            </a>
            {showTooltip && (
              <div className="absolute bottom-full right-0 bg-gray-800 text-white px-2 py-1 rounded text-xs whitespace-nowrap mb-2 max-w-xs overflow-hidden text-ellipsis shadow-md">
                {linkError || !isValidUrl(job.applyLink) || !isLikelyValidJobUrl(job.applyLink)
                  ? 'Searching for job...'
                  : job.applyLink}
                <div className="absolute top-full right-3 border-4 border-gray-800 border-t-gray-800 border-r-transparent border-b-transparent border-l-transparent"></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobCards;
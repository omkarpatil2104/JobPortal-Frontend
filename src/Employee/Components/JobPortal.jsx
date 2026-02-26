import React, { useState, useEffect } from 'react';
import { FiSearch, FiBriefcase, FiMapPin, FiClock, FiDollarSign, FiCalendar, FiExternalLink, FiTrash2, FiLogOut, FiMenu, FiX, FiTrendingUp, FiFileText } from 'react-icons/fi';
import { FaRegBookmark, FaBookmark } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import httpClient from '../../Api/axios';
import SubscriptionModal from './SubscriptionModal';
import Logo from '../../SCOOPEN_LOGO.jpg';
import ExpiringReminderModal from './ExpiringReminderModal';
import { useDispatch } from 'react-redux';
import { setAuthenticatedFalse } from '../../store/authSlice';
import JobSearch from "./../../Components/JobSearch";
import SavedJobsPage from '../../Components/SavedJobPage';
import { useSelector } from 'react-redux';
import { Flame } from "lucide-react";
import { motion } from "framer-motion";
import { setSearchStr } from '../../store/authSlice';

// ExpiringModal Component (inline to avoid import issues)
const ExpiringModal = ({ onClose, onRenew, daysRemaining, paymentExpiryDate }) => {
  const handleRenew = () => {
    window.location.href = "https://rzp.io/rzp/07GbAAva";
  };

  const handleContinue = () => {
    onClose();
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const paymentSuccess = urlParams.get('payment_success');
    
    if (paymentSuccess === 'true') {
      localStorage.setItem('paymentDone', 'true');
      localStorage.setItem('expired', 'false');
      localStorage.setItem('expiringSoon', 'false');
      if (onRenew) {
        onRenew();
      }
    }
  }, [onRenew]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getUrgencyColor = () => {
    if (daysRemaining === 1) return 'text-red-600';
    if (daysRemaining <= 3) return 'text-orange-600';
    return 'text-yellow-600';
  };

  const getUrgencyBg = () => {
    if (daysRemaining === 1) return 'bg-red-100';
    if (daysRemaining <= 3) return 'bg-orange-100';
    return 'bg-yellow-100';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-4 sm:p-6 shadow-2xl mx-2">
        <div className="text-center">
          <div className={`mx-auto flex items-center justify-center h-10 w-10 sm:h-12 sm:w-12 rounded-full ${getUrgencyBg()} mb-3 sm:mb-4`}>
            <svg className={`h-5 w-5 sm:h-6 sm:w-6 ${getUrgencyColor()}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>

          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {daysRemaining === 1 ? 'Subscription Expires Tomorrow!' : 'Subscription Expiring Soon!'}
          </h3>

          <div className="mt-2 text-sm text-gray-600">
            <p className={`font-semibold ${getUrgencyColor()}`}>
              {daysRemaining === 1 
                ? `Only 1 day remaining!` 
                : `Only ${daysRemaining} days remaining!`
              }
            </p>
            <p className="mt-2">
              Your subscription expires on {formatDate(paymentExpiryDate)}.
            </p>
            <p className="mt-1">
              Renew now to avoid any interruption in your job search.
            </p>
          </div>

          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Don't lose access to:</h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>✓ Unlimited job searches</li>
              <li>✓ Your saved jobs</li>
              <li>✓ Direct apply features</li>
              <li>✓ Premium job listings</li>
            </ul>
          </div>

          {daysRemaining === 1 && (
            <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-700 font-medium">
                ⚠️ Your access will be suspended after tomorrow!
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            className={`flex-1 rounded-md border border-transparent shadow-sm px-4 py-2 ${
              daysRemaining === 1 
                ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500' 
                : 'bg-orange-600 hover:bg-orange-700 focus:ring-orange-500'
            } text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:text-sm transition-colors duration-200`}
            onClick={handleRenew}
          >
            Renew Now (₹99/month)
          </button>
          
          <button
            type="button"
            className="flex-1 rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:text-sm transition-colors duration-200"
            onClick={handleContinue}
          >
            Continue for Now
          </button>
        </div>

        {daysRemaining <= 2 && (
          <div className="mt-4 text-center">
            <p className="text-xs text-green-600 font-medium">
              🎉 Special Offer: Renew now and get your first month at ₹79!
            </p>
          </div>
        )}

        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            Renew now for uninterrupted access. You can manage your subscription anytime.
          </p>
        </div>
      </div>
    </div>
  );
};

// JobCard component with the design from your first component
export const JobCard = ({ job, isSaved = false, onSave, onRemove, employeeId }) => {

  const [showTooltip, setShowTooltip] = useState(false);
  const [linkError, setLinkError] = useState(false);
  const [directUrl, setDirectUrl] = useState('');
  const [checkedLink, setCheckedLink] = useState(false);
  const [isSavedState, setIsSavedState] = useState(isSaved);
  const [isSaving, setIsSaving] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setIsSavedState(isSaved);
  }, [isSaved]);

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
  }, [job.platform, job.jobTitle, job.location, job.company]);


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
    
    if (isSavedState) {
      if (onRemove) {
        onRemove(job.id);
      }
    } else {
      if (onSave) {
        onSave(job);
      }
    }
  };

  const handleRemoveJob = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onRemove) {
      onRemove(job.id);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden h-[280px] hover:shadow-lg transition-shadow duration-300 border border-gray-100 w-full max-w-sm flex flex-col justify-between">
      <div className="p-4 sm:p-5 flex flex-col h-full">
        {/* Top: Title + Save */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-3">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-800 mb-1 line-clamp-2">{job.jobTitle}</h3>
            <p className="text-sm text-gray-500 mb-2">{job.company}</p>
          </div>
          <button
            onClick={isSavedState ? handleRemoveJob : handleSaveJob}
            className={`self-end sm:self-start text-gray-400 hover:text-red-500 transition-colors`}
            aria-label={isSavedState ? 'Remove saved job' : 'Save job'}
          >
            {isSaving ? (
              <span className="text-xl">...</span>
            ) : isSavedState ? (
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
              <FiMapPin className="mr-1 text-gray-400 w-[13px]" />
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





// HotOpeningBanner Component
export const HotOpeningBanner = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full bg-gradient-to-r from-red-500 to-orange-500 text-white font-semibold py-3 px-6 flex items-center justify-center shadow-md rounded-lg mb-6"
    >
      <Flame className="mr-2 h-5 w-5 animate-pulse" />
      <span className="text-lg">🔥 Hot Openings – Apply Now!</span>
    </motion.div>
  );
};

// Terms & Conditions Icon Component - FIXED VERSION
const TermsConditionsIcon = () => {

  const navigate = useNavigate();
  const [showTooltip, setShowTooltip] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleClick = () => {
    navigate("/terms&conditions");
  };

  return (
    <div className={`fixed z-[100] ${isMobile ? 'bottom-20 right-4' : 'bottom-6 right-6'}`}>
      {/* Tooltip */}
      {showTooltip && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`absolute bg-gray-900 text-white px-3 py-2 rounded-lg shadow-xl ${
            isMobile 
              ? 'bottom-full right-0 mb-2 w-48 text-center' 
              : 'right-full bottom-0 mr-3 w-56 text-left'
          }`}
          style={{ zIndex: 101 }}
        >
          <div className="text-sm font-medium">
            Terms & Conditions
          </div>
          <div className="text-xs text-gray-200 mt-1">
            Read our terms of service, privacy policy, and user guidelines
          </div>
          {/* Tooltip arrow */}
          <div className={`absolute ${
            isMobile 
              ? 'top-full right-4 border-4 border-gray-900 border-t-gray-900 border-r-transparent border-b-transparent border-l-transparent' 
              : 'left-full top-1/2 transform -translate-y-1/2 border-4 border-gray-900 border-l-gray-900 border-t-transparent border-r-transparent border-b-transparent'
          }`}></div>
        </motion.div>
      )}

      {/* Icon Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleClick}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onFocus={() => setShowTooltip(true)}
        onBlur={() => setShowTooltip(false)}
        className={`
          bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg 
          transition-all duration-300 hover:shadow-xl flex items-center justify-center
          ${isMobile 
            ? 'w-12 h-12' 
            : 'w-14 h-14'
          }
        `}
        aria-label="Terms and Conditions"
        style={{ zIndex: 102 }}
      >
        <FiFileText className={isMobile ? "w-5 h-5" : "w-6 h-6"} />
      </motion.button>
    </div>
  );
};

const JobPortal = () => {
  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSavedJobs, setShowSavedJobs] = useState(false); 
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [showExpiringModal, setShowExpiringModal] = useState(false);
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const [initialJobs, setinitialJobs] = useState([]);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const scrapDataCount = useSelector((state) => state.auth.scrapDataCount);
  const searchStr = useSelector((state) => state.auth.searchStr);

  useEffect(() => {
    console.log('searchStr', searchStr);
  }, [searchStr]);

  useEffect(() => {
    dispatch(setSearchStr(''));
  }, []);

  const employeeId = localStorage.getItem('userId');

  // Load saved jobs from API if subscription is valid
  const fetchSavedJobs = async () => {
    if (!employeeId) return;
    
    try {
      const response = await httpClient.get(`/api/saved-jobs/getSavedJobByEmpId/${employeeId}`);
      setSavedJobs(response.data);
    } catch (error) {
      console.error('Error fetching saved jobs:', error);
    }
  };

  useEffect(() => {
    // Check subscription status on component mount
    checkSubscriptionStatus();
    fetchSavedJobs();
  }, [employeeId]);

  const checkSubscriptionStatus = async () => {
    try {
      // Get user data from localStorage first
      const paymentDone = localStorage.getItem('paymentDone') === 'true';
      const expired = localStorage.getItem('expired') === 'true';
      const expiringSoon = localStorage.getItem('expiringSoon') === 'true';
      const daysRemaining = parseInt(localStorage.getItem('daysRemaining') || '0');
      const paymentExpiryDate = localStorage.getItem('paymentExpiryDate');
      
      const userData = {
        paymentDone,
        expired,
        expiringSoon,
        daysRemaining,
        paymentExpiryDate
      };
      
      setSubscriptionData(userData);

      // Check if subscription is expired
      if (expired) {
        setShowSubscriptionModal(true);
      } 
      // Check if subscription is expiring soon (5 days or less)
      else if (expiringSoon && daysRemaining <= 5 && daysRemaining > 0) {
        setShowExpiringModal(true);
      }
      // If no payment done at all
      else if (!paymentDone) {
        setShowSubscriptionModal(true);
      }

    } catch (error) {
      console.error('Error checking subscription status:', error);
      // If error, check localStorage as fallback
      const paymentDone = localStorage.getItem('paymentDone') === 'true';
      if (!paymentDone) {
        setShowSubscriptionModal(true);
      }
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    
    // Check subscription before allowing search
    if (subscriptionData?.expired || !subscriptionData?.paymentDone) {
      setShowSubscriptionModal(true);
      return;
    }
    
    try {
      setIsLoading(true);
      setHasSearched(true);
      const response = await httpClient.get(`/api/jobs/findJobByTitle/{jobTitle}?jobTitle=${searchTerm}`);
      let resp = response.data.reverse();
      setinitialJobs(resp);
      setJobs(resp);
    } catch (error) {
      console.error('Error searching jobs:', error);
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  };

  const [jobsLength, setjobsLength] = useState(0);

  useEffect(() => {
    setjobsLength(jobs.length);
  }, [jobs]);

  const getAll = async () => {
    // Check subscription before loading jobs
    if (subscriptionData?.expired || !subscriptionData?.paymentDone) {
      return;
    }

    try {
      setIsLoading(true);
      setHasSearched(true);
      const response = await httpClient.get(`/api/jobs/findJobByTitle/{jobTitle}?jobTitle=${searchStr}`);
      let resp = response.data.reverse();
      setjobsLength(resp.length);
      setinitialJobs(resp);
      setJobs(resp);
    } catch (error) {
      console.error('Error searching jobs:', error);
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
   getAll();
  }, [searchStr]);

  useEffect(() => {
    // Only load jobs if subscription is valid
    if (subscriptionData && !subscriptionData.expired && subscriptionData.paymentDone) {
      getAll();
    }
  }, [subscriptionData]);

  const handleJobSave = async (job) => {
    
    if (!employeeId) {
      navigate('/login');
      return;
    }

    // Check subscription before allowing job save
    if (subscriptionData?.expired || !subscriptionData?.paymentDone) {
      setShowSubscriptionModal(true);
      return;
    }

    try {
      // Check if job is already saved
      const isAlreadySaved = savedJobs.some(savedJob => savedJob.id === job.id);
      if (isAlreadySaved){
        alert ('job already saved!');
        return;
      } 

      // Save job to API
      await httpClient.post(`/api/saved-jobs/${employeeId}/${job.id}`);
      alert ('job saved!');
      // Update local state
      const updatedSavedJobs = [...savedJobs, job];
      setSavedJobs(updatedSavedJobs);
    } catch (error) {
      alert ('job already saved!');
      console.error('Error saving job:', error);
    }
  };

  const handleRemoveJob = async (jobId) => {  
    if (!employeeId) return;

    try {
      // Remove job from API
      await httpClient.delete(`/api/saved-jobs/${employeeId}/${jobId}`);
      
      // Update local state
      const updatedSavedJobs = savedJobs.filter(job => job.id !== jobId);
      setSavedJobs(updatedSavedJobs);
    } catch (error) {
      console.error('Error removing job:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('userId');
    localStorage.removeItem('FullName');
    localStorage.removeItem('MobileNo');
    localStorage.removeItem('email');
    localStorage.removeItem('paymentDone');
    dispatch(setAuthenticatedFalse());
  };

  const handleSubscriptionSuccess = () => {
    // Refresh subscription status after successful payment
    checkSubscriptionStatus();
    setShowSubscriptionModal(false);
    setShowExpiringModal(false);
  };

  useEffect(() => {
    console.log('jobsLength', jobsLength);
  }, [jobsLength]);

  // Render subscription modal if expired or no payment
  if (showSubscriptionModal) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SubscriptionModal 
          onClose={() => setShowSubscriptionModal(false)}
          onSuccess={handleSubscriptionSuccess}
          isRenewal={subscriptionData?.expired}
          subscriptionData={subscriptionData}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8 px-3 sm:px-6 lg:px-8 relative">
      {/* Expiring Soon Modal */}
      {showExpiringModal && subscriptionData?.daysRemaining > 0 && (
        <ExpiringReminderModal 
          daysRemaining={subscriptionData.daysRemaining}
          onClose={() => setShowExpiringModal(false)}
        />
      )}

      {/* Terms & Conditions Icon - NOW PROPERLY POSITIONED */}
      <TermsConditionsIcon />

      <div className="max-w-7xl mx-auto">
        {/* Header with Logo - Significantly Increased Size */}
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <div className="flex items-center space-x-3 sm:space-x-4 md:space-x-5">
            <div className="flex-shrink-0">
              <img 
                src={Logo} 
                alt="Job Portal Logo" 
                className="h-16 w-16 sm:h-20 sm:w-20 md:h-28 md:w-28 lg:h-32 lg:w-32 xl:h-36 xl:w-36 object-contain transition-transform duration-300 hover:scale-105"
              />
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-blue-700 leading-tight">JobConnect</h1>
              <p className="text-sm sm:text-base md:text-lg text-gray-600 mt-1 sm:mt-2">Connecting talent with opportunity</p>
            </div>
          </div>
          
          {/* Mobile menu button */}
          <div className="sm:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none"
            >
              {isMobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
          
          {/* Desktop buttons */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Subscription Status Indicator */}
            {subscriptionData?.expiringSoon && subscriptionData?.daysRemaining <= 5 && (
              <div className="flex items-center bg-yellow-100 text-yellow-800 px-3 py-2 rounded-lg text-sm">
                <FiClock className="mr-1" />
                {subscriptionData.daysRemaining} days left
              </div>
            )}
            
            <button 
              onClick={() => setShowSavedJobs(!showSavedJobs)}
              className="flex items-center bg-blue-100 hover:bg-blue-200 text-blue-800 py-2 px-4 rounded-lg transition-colors duration-200 text-sm font-medium"
            >
              <FaRegBookmark className="mr-2" />
              {showSavedJobs ? 'Back to Search' : `Saved`}
            </button>
            <button 
              onClick={handleLogout}
              className="flex items-center bg-red-100 hover:bg-red-200 text-red-800 py-2 px-4 rounded-lg transition-colors duration-200 text-sm font-medium"
            >
              <FiLogOut className="mr-2" />
              Logout
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="sm:hidden mb-6 bg-white p-4 rounded-lg shadow-md border border-gray-200">
            {/* Subscription Status Indicator */}
            {subscriptionData?.expiringSoon && subscriptionData?.daysRemaining <= 5 && (
              <div className="flex items-center justify-center bg-yellow-100 text-yellow-800 px-3 py-2 rounded-lg text-sm mb-3">
                <FiClock className="mr-2" />
                {subscriptionData.daysRemaining} days left
              </div>
            )}
            
            <button 
              onClick={() => {
                setShowSavedJobs(!showSavedJobs);
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center justify-center w-full bg-blue-100 hover:bg-blue-200 text-blue-800 py-3 px-4 rounded-lg transition-colors duration-200 text-sm font-medium mb-3"
            >
              <FaRegBookmark className="mr-2" />
              {showSavedJobs ? 'Back to Search' : `Saved Jobs`}
            </button>
            <button
              onClick={() => {
                handleLogout();
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center justify-center w-full bg-red-100 hover:bg-red-200 text-red-800 py-3 px-4 rounded-lg transition-colors duration-200 text-sm font-medium"
            >
              <FiLogOut className="mr-2" />
              Logout
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center items-center py-12 sm:py-20">
            <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-t-2 border-b-2 border-blue-500"></div>
            <span className="ml-2 sm:ml-3 text-gray-700 text-sm sm:text-base">Searching jobs...</span>
          </div>
        ) : showSavedJobs ? (
          <>
            {jobsLength + scrapDataCount === 0 ? (
              <div className="text-center py-8 sm:py-12">
                <div className="mx-auto w-16 h-16 sm:w-24 sm:h-24 bg-gray-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                  <FaRegBookmark className="text-gray-400 text-xl sm:text-3xl" />
                </div>
                <h3 className="text-lg sm:text-xl font-medium text-gray-900">No saved jobs yet</h3>
                <p className="mt-1 sm:mt-2 text-gray-500 text-sm sm:text-base">
                  Save jobs to view them here later.
                </p>
                <button 
                  onClick={() => setShowSavedJobs(false)}
                  className="mt-3 sm:mt-4 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 sm:px-6 rounded-md font-medium transition-colors duration-200 text-sm sm:text-base"
                >
                  Search Jobs
                </button>
              </div>
            ) : (
              <div className='flex flex-col w-full'>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
                  {savedJobs?.map((job) => (
                    <JobCard 
                      key={job.id} 
                      job={job} 
                      isSaved={true} 
                      onRemove={handleRemoveJob}
                      employeeId={employeeId}
                    />
                  ))}
                </div>
                <SavedJobsPage/>
              </div>
            )}
          </>
        ) : (
          <>
            {/* { (jobsLength + scrapDataCount) > 0 ? ( */}
              <div>
                <JobSearch  initialJobs={jobs} handleJobSave={handleJobSave} employeeId={employeeId}/>
                {/* Hot Opening Banner */}
                {/* <HotOpeningBanner />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {jobs?.map((job) => (
                    <JobCard 
                      key={job.id}
                      job={job}
                      onSave={handleJobSave}
                      employeeId={employeeId}
                    />
                  ))}
                </div> */}
              </div>
            {/* ) : (
              <div className="text-center py-8 sm:py-12">
                <div className="mx-auto w-16 h-16 sm:w-24 sm:h-24 bg-gray-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                  <FiSearch className="text-gray-400 text-xl sm:text-3xl" />
                </div>
                <h3 className="text-lg sm:text-xl font-medium text-gray-900">No jobs found</h3>
                <p className="mt-1 sm:mt-2 text-gray-500 text-sm sm:text-base">
                  Try a different search term or check back later.
                </p>
              </div>
            )} */}
          </>
        )}
      </div>
    </div>
  );
};

export default JobPortal;

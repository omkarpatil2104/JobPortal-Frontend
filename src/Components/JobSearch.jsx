import React, { useState, useEffect, useRef } from 'react';
import { connectToJobStream } from '../services/jobService';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setSearchStr } from '../store/authSlice';
import { JobCard } from '../Employee/Components/JobPortal';
import { HotOpeningBanner } from '../Employee/Components/JobPortal';
import JobCards from './JobCard';

const JobSearch = ({ initialJobs = [], handleJobSave, employeeId }) => {
  const [query, setQuery] = useState('');
  const [streamJobs, setStreamJobs] = useState([]);
  const [loading, setLoading] = useState(false);  
  const [status, setStatus] = useState('');
  const eventSourceRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const searchStr = useSelector((state) => state.auth.searchStr);

  // Debug effect to see what's happening
  useEffect(() => {
    console.log('Stream Jobs Updated:', streamJobs);
    console.log('Initial Jobs:', initialJobs);
    console.log('Loading:', loading);
    console.log('Status:', status);
  }, [streamJobs, initialJobs, loading, status]);

  // Clean up event source on unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        console.log('Event source cleaned up');
      }
    };
  }, []);

  const AfterSearch = (searchQuery) => {
    console.log('Starting AfterSearch with query:', searchQuery);
    
    // Reset only stream jobs
    setStreamJobs([]);
    setLoading(true);
    setStatus('Starting job search...');

    const onJobsReceived = (jobBatch) => {
      console.log('Jobs received:', jobBatch);
      if (!Array.isArray(jobBatch)) {
        console.error("jobBatch is not an array:", jobBatch);
        return;
      }
      
      setStreamJobs(prevJobs => {
        const newJobs = [...prevJobs, ...jobBatch];
        console.log('Updated stream jobs:', newJobs);
        return newJobs;
      });
      
      setStatus(`Found ${jobBatch.length} new jobs - Total: ${streamJobs.length + jobBatch.length}`);
    };

    const onComplete = (message) => {
      console.log('Search completed:', message);
      setLoading(false);
      setStatus(`Search completed: ${message}`);
    };

    const onError = (errorMessage) => {
      console.error('Search error:', errorMessage);
      setLoading(false);
      setStatus(`Error: ${errorMessage}`);
    };

    try {
      console.log('Connecting to job stream...');
      const eventSource = connectToJobStream(searchQuery, onJobsReceived, onComplete, onError);
      eventSourceRef.current = eventSource;
      console.log('Event source created:', eventSource);
    } catch (error) {
      console.error('Failed to connect to job stream:', error);
      setLoading(false);
      setStatus('Failed to start job search');
    }
  };

  const [searchString, setsearchString] = useState('');
    const [filteredItems, setFilteredItems] = useState(initialJobs);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    console.log('Search initiated for:', query);
    
    // Call dispatch immediately 
    // dispatch(setSearchStr(query)); 
   let term =  query.toLowerCase()

    setsearchString(term);

     const filtered = initialJobs?.filter(item => 
      item.jobTitle.toLowerCase().includes(term)
    );
    
    setFilteredItems(filtered);
    
    // Then call AfterSearch after 4 seconds
    setTimeout(() => {
      console.log('Calling AfterSearch after timeout');
      AfterSearch(query);
    }, 4000);
  };

  const handleSavedJobsClick = () => {
    navigate('/savedjob');
  };

  // Combine jobs - streaming jobs first
  const displayJobs = [...streamJobs, ...initialJobs];
  console.log('Display jobs:', displayJobs);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      {/* Search Form */}
      <form onSubmit={handleSearch} className="w-full max-w-3xl mx-auto mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-2 w-full">
          <div className="flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter job title (e.g. React Developer, Data Scientist)"
              className="w-full px-4 py-3 text-base sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className={`w-full sm:w-auto px-6 py-3 text-base font-medium text-white rounded-lg ${
              loading ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Searching...
              </span>
            ) : (
              <span className="flex items-center justify-center">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Search Jobs
              </span>
            )}
          </button>
        </div>
      </form>

      {/* Search Status - ALWAYS VISIBLE */}
      <div className="max-w-3xl mx-auto mb-6">
        {loading && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
            <div className="text-blue-700 font-medium">{status}</div>
          </div>
        )}
        {!loading && status && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <div className="text-green-700 font-medium">{status}</div>
          </div>
        )}
      </div>

      

      {/* Job Results Section */}
      <div className="mt-8">
        {/* Streaming Jobs Section - Show only when we have streaming results */}
        {streamJobs.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {streamJobs.length} jobs found
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {streamJobs?.map((job, index) => (
                <JobCards 
                  key={`stream-${job.id || index}`}
                  job={job}
                  onSave={handleJobSave}
                  employeeId={employeeId}
                />
              ))}
            </div>
          </div>
        )}

        {/* Initial/Static Jobs Section */}
        {initialJobs.length > 0 && (
          <div>
            {/* Hot Opening Banner */}
      <HotOpeningBanner />
            {/* <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Available Jobs ({initialJobs.length} jobs)
            </h2> */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredItems?.map((job, index) => (
                <JobCard 
                  key={`initial-${job.id || index}`}
                  job={job}
                  onSave={handleJobSave}
                  employeeId={employeeId}
                />
              ))}
            </div>
          </div>
        )}

        {/* No Jobs Found Message */}
        {displayJobs.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg mb-4">No jobs found yet</div>
            <p className="text-gray-400">Try searching for a job title to see results</p>
          </div>
        )}
      </div>

     
    </div>
  );
};

export default JobSearch;
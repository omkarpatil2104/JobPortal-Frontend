import React from 'react';
import JobCard from './JobCard';
import '../styles/JobList.css';

const JobList = ({ jobs, loading, status }) => {
  return (

    <div className="job-list-container">
      <div className="status-bar">
        {status && <p>{status}</p>}
      </div>
      
      {loading && jobs.length === 0 && (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Searching for jobs...</p>
        </div>
      )}
      
      {jobs.length > 0 ? (
        <div className="job-count">
          <h2>Found {jobs.length} jobs</h2>   
        </div>
      ) : null}
      
      <div className="job-grid"> 
        {jobs.map((job, index) => (
          <JobCard key={index} job={job} />
        ))}
      </div>
      
    </div>
  );
};

export default JobList; 
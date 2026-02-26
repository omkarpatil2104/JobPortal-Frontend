import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import JobSearch from '../Components/JobSearch';

function JobPortal() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('studentId');
    
    console.log('User logged out');
    
    navigate('/login');
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Job Search Portal</h1>
        <button className="logout-button" onClick={handleLogout}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill="currentColor"
            viewBox="0 0 16 16"
          >
            <path
              fillRule="evenodd"
              d="M10 3.5a.5.5 0 0 0-.5-.5h-8a.5.5 0 0 0-.5.5v9a.5.5 0 0 0 .5.5h8a.5.5 0 0 0 .5-.5v-2a.5.5 0 0 1 1 0v2A1.5 1.5 0 0 1 9.5 14h-8A1.5 1.5 0 0 1 0 12.5v-9A1.5 1.5 0 0 1 1.5 2h8A1.5 1.5 0 0 1 11 3.5v2a.5.5 0 0 1-1 0v-2z"
            />
            <path
              fillRule="evenodd"
              d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708l3-3z"
            />
          </svg>
          <span>Logout</span>
        </button>
      </header>
      <main>
        <JobSearch />
      </main>
      <footer className="app-footer">
        <p>© {new Date().getFullYear()} Job Search Portal. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default JobPortal;     

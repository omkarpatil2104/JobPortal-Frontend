// src/services/jobService.js

import { baseURL } from "../Api/axios";

// Base URL for your API - using relative path since frontend and backend are served from same origin
const API_BASE_URL = baseURL;

// Function to connect to SSE endpoint
export const connectToJobStream = (jobTitle, onJobsReceived, onComplete, onError, onWarning) => {
  // Close any existing connection

  if (window.jobEventSource) {
    window.jobEventSource.close();
  }

  const url = `${API_BASE_URL}/stream-all?jobTitle=${encodeURIComponent(jobTitle)}`;
  const eventSource = new EventSource(url);
  window.jobEventSource = eventSource;

  // Also fetch admin panel jobs simultaneously
  // fetchAdminPanelJobs(jobTitle, onJobsReceived, onWarning);

  // Handle job batches
  eventSource.addEventListener('jobs', function (event) {
    try { 
      const jobBatch = JSON.parse(event.data);

      // Check if batch has an error key (like Shine scraper failed)
      if (jobBatch.error) {
        console.warn("Scraper error:", jobBatch.error);
        if (onWarning) onWarning(jobBatch.error); // Show warning in UI
        return; // Skip processing this batch, but keep listening
      }

      onJobsReceived(jobBatch);
    } catch (error) {
      console.error('Error parsing job data:', error);
      if (onWarning) onWarning('Some job data could not be processed.');
      // Don't close the stream — continue listening for next batch
    }
  });

  // Handle completion (only close on explicit complete)
  eventSource.addEventListener('complete', function (event) {
    onComplete(event.data);
    eventSource.close();
    window.jobEventSource = null;
  });

  // Handle SSE-level errors (network issues)
  eventSource.onerror = function (error) {
    console.error('SSE Connection Error:', error);

    // Retry logic (optional)
    if (eventSource.readyState === EventSource.CLOSED) {
      if (onWarning) onWarning('Connection lost. Retrying...');
      // Optionally reconnect automatically after delay
      setTimeout(() => {
        connectToJobStream(jobTitle, onJobsReceived, onComplete, onError, onWarning);
      }, 3000);
    }

    // Do not close manually here — let browser retry automatically
    // unless eventSource.readyState is CLOSED
  };

  return eventSource;
};

// Function to fetch admin panel jobs separately
const fetchAdminPanelJobs = async (jobTitle, onJobsReceived, onWarning) => {
  try {
    const response = await fetch(`${API_BASE_URL}/jobs/findJobByTitle/${encodeURIComponent(jobTitle)}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const adminPanelJobs = await response.json();
    
    // If we got valid jobs data, send it through the same callback
    if (adminPanelJobs && Array.isArray(adminPanelJobs) && adminPanelJobs.length > 0) {
      onJobsReceived({
        source: 'admin_panel',
        jobs: adminPanelJobs,
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    console.warn('Error fetching admin panel jobs:', error);
    if (onWarning) onWarning('Could not fetch admin panel jobs. Showing only scraped jobs.');
  }
};

// Function to get all jobs (non-streaming) - updated to include admin panel jobs
export const searchJobs = async (jobTitle) => {
  try {
    // Fetch both streaming jobs and admin panel jobs simultaneously
    const [streamingJobsResponse, adminPanelJobsResponse] = await Promise.allSettled([
      fetch(`${API_BASE_URL}/google?jobTitle=${encodeURIComponent(jobTitle)}`),
      fetch(`${API_BASE_URL}/jobs/findJobByTitle/${encodeURIComponent(jobTitle)}`)
    ]);

    const allJobs = [];

    // Process streaming jobs response
    if (streamingJobsResponse.status === 'fulfilled' && streamingJobsResponse.value.ok) {
      const streamingJobs = await streamingJobsResponse.value.json();
      if (Array.isArray(streamingJobs)) {
        allJobs.push(...streamingJobs.map(job => ({ ...job, source: job.source || 'streaming' })));
      }
    } else if (streamingJobsResponse.status === 'rejected') {
      console.warn('Failed to fetch streaming jobs:', streamingJobsResponse.reason);
    }

    // Process admin panel jobs response
    if (adminPanelJobsResponse.status === 'fulfilled' && adminPanelJobsResponse.value.ok) {
      const adminPanelJobs = await adminPanelJobsResponse.value.json();
      if (Array.isArray(adminPanelJobs)) {
        allJobs.push(...adminPanelJobs.map(job => ({ ...job, source: 'admin_panel' })));
      }
    } else if (adminPanelJobsResponse.status === 'rejected') {
      console.warn('Failed to fetch admin panel jobs:', adminPanelJobsResponse.reason);
    }

    return allJobs;
  } catch (error) {
    console.error('Error fetching jobs:', error);
    throw error;
  }
};

// Additional function to get only admin panel jobs (if needed separately)
export const getAdminPanelJobs = async (jobTitle) => {
  try {
    const response = await fetch(`${API_BASE_URL}/jobs/findJobByTitle/${encodeURIComponent(jobTitle)}`);
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching admin panel jobs:', error);
    throw error;
  }
};
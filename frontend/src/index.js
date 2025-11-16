import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { navigateTo } from './navigation';

// Handle navigation errors
window.addEventListener('error', (e) => {
  if (e.message.includes('Failed to fetch') || 
      e.message.includes('NetworkError')) {
    console.log('Network error detected, clearing auth...');
    localStorage.clear();
    sessionStorage.clear();
    navigateTo('/login', { replace: true });
  }
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (e) => {
  if (e.reason?.message?.includes('401') || 
      e.reason?.response?.status === 401) {
    console.log('Auth error detected, redirecting...');
    localStorage.clear();
    sessionStorage.clear();
    navigateTo('/login', { replace: true });
  }
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
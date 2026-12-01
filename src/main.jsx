import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import { ScholarshipsProvider } from './lib/ScholarshipsContext.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <ScholarshipsProvider>
        <App />
      </ScholarshipsProvider>
    </HashRouter>
  </React.StrictMode>
);

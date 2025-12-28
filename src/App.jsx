import React from 'react';
import './App.css';
import DashboardLayout from './components/DashboardLayout';
import EngineerTracking from './pages/EngineerTracking';

function App() {
  return (
    <DashboardLayout>
      <EngineerTracking />
    </DashboardLayout>
  );
}

export default App;

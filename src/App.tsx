import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminDashboard } from './admin/AdminDashboard';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { JourneyController } from './components/transitions/JourneyController';
import { AudioProvider } from './context/AudioContext';
import { JourneyProvider } from './context/JourneyContext';

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AudioProvider>
          <JourneyProvider>
            <Routes>
              <Route path="/" element={<JourneyController />} />
              <Route path="/admin/*" element={<AdminDashboard />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </JourneyProvider>
        </AudioProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import Login from './components/Login';
import FacultyDashboard from './components/FacultyDashboard';
import CreateExam from './components/CreateExam';
import AddQuestions from './components/AddQuestions';
import StudentDashboard from './components/StudentDashboard'; // <--- NEW IMPORT
import TakeExam from './components/TakeExam'; // <--- NEW IMPORT

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Login />} />
          
          {/* Faculty Routes */}
          <Route path="/faculty-dashboard" element={<FacultyDashboard />} />
          <Route path="/create-exam" element={<CreateExam />} />
          <Route path="/add-questions/:examId" element={<AddQuestions />} />
          
          {/* Student Routes */}
          <Route path="/student-dashboard" element={<StudentDashboard />} />
          <Route path="/take-exam/:examId" element={<TakeExam />} /> {/* <--- NEW ROUTE */}
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
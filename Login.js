import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../App.css'; // Import our professional styles

const Login = () => {
    const [role, setRole] = useState('student'); // Default is student
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        try {
            // Send data to your Backend
            const response = await axios.post('http://localhost:5000/api/auth/login', {
                username,
                password,
                role
            });

            if (response.data.message === "Login Successful") {
                // Save user info to browser storage
                localStorage.setItem('user', JSON.stringify(response.data.user));
                
                // Redirect based on role
                if (role === 'faculty') {
                    navigate('/faculty-dashboard');
                } else {
                    navigate('/student-dashboard');
                }
            }
        } catch (err) {
            setError('Invalid credentials or Server Error');
        }
    };

    return (
        <div className="container-fluid" style={{ alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)' }}>
            <div className="card-custom" style={{ width: '400px', padding: '2rem' }}>
                
                {/* Header Section */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ color: 'var(--primary-color)', fontWeight: '700', margin: 0 }}>Exam Portal</h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Secure Login Access</p>
                </div>

                {/* Role Toggle Switch */}
                <div className="role-toggle">
                    <div 
                        className={`role-option ${role === 'student' ? 'active' : ''}`}
                        onClick={() => setRole('student')}
                    >
                        Student
                    </div>
                    <div 
                        className={`role-option ${role === 'faculty' ? 'active' : ''}`}
                        onClick={() => setRole('faculty')}
                    >
                        Faculty
                    </div>
                </div>

                {/* Login Form */}
                <form onSubmit={handleLogin}>
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>
                            {role === 'student' ? 'Roll Number' : 'Faculty ID'}
                        </label>
                        <input 
                            type="text" 
                            className="form-control-custom"
                            placeholder={role === 'student' ? "e.g. 24EC001" : "e.g. 22ECT001"}
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required 
                        />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>
                            Password
                        </label>
                        <input 
                            type="password" 
                            className="form-control-custom"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required 
                        />
                    </div>

                    {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>{error}</div>}

                    <button type="submit" className="btn-primary-custom">
                        Login as {role === 'student' ? 'Student' : 'Faculty'}
                    </button>
                </form>

                <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.8rem', color: '#94a3b8' }}>
                    © 2026 Online Examination System
                </div>
            </div>
        </div>
    );
};

export default Login;
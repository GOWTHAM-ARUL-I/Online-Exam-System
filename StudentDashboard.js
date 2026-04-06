import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Badge } from 'react-bootstrap';
import '../App.css';

const StudentDashboard = () => {
    const [exams, setExams] = useState([]);
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        if (user && user.role === 'student') {
            fetchExams();
        } else {
            navigate('/');
        }
    }, []);

    const fetchExams = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/student/exams/${user.class_section}/${user.id}`);
            setExams(response.data);
        } catch (error) {
            console.error("Error fetching exams");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/');
    };

    const handleStartExam = (exam) => {
        const currentTime = new Date();
        const examTime = new Date(exam.scheduled_time);

        if (currentTime < examTime) {
            alert(`Wait! Exam starts at ${examTime.toLocaleString()}`);
            return;
        }
        navigate(`/take-exam/${exam.id}`);
    };

    return (
        <div className="container-fluid" style={{ background: '#f8fafc', minHeight: '100vh', padding: '0' }}>

            {/* --- HERO SECTION / BRANDING --- */}
            <div style={{ background: 'white', padding: '1.5rem 3rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <img
                        src="https://sece.ac.in/wp-content/uploads/2024/05/clg-logo2-scaled.webp"
                        alt="Sri Eshwar College of Engineering Logo"
                        style={{ height: '60px', marginRight: '1.5rem' }}
                    />
                    <div>
                        <h1 style={{ color: '#1e293b', fontWeight: '800', margin: 0, fontSize: '2rem' }}>
                            Student Assessment Portal
                        </h1>
                        <p style={{ color: '#64748b', margin: '0.2rem 0 0', fontSize: '1.1rem' }}>
                            Welcome back, <span style={{ color: '#0f172a', fontWeight: '600' }}>{user?.full_name}</span> 👋
                        </p>
                    </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                    <div style={{ marginBottom: '0.5rem', fontSize: '0.9rem', color: '#64748b' }}>
                        Logged in as <strong style={{ color: '#1e293b' }}>{user?.username}</strong>
                    </div>
                    <button
                        onClick={handleLogout}
                        style={{
                            padding: '0.6rem 1.5rem',
                            background: 'white',
                            color: '#ef4444',
                            border: '1px solid #fecaca',
                            borderRadius: '0.5rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            transition: 'all 0.2s'
                        }}
                        onMouseOver={(e) => e.target.style.background = '#fef2f2'}
                        onMouseOut={(e) => e.target.style.background = 'white'}
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* --- MAIN CONTENT AREA --- */}
            <div style={{ padding: '3rem' }}>

                {/* Section Title & Class Badge */}
                <div style={{ marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <h2 style={{ color: '#334155', fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>My Scheduled Exams</h2>
                    <span style={{ background: '#dbeafe', color: '#1e40af', padding: '0.3rem 1rem', borderRadius: '20px', fontSize: '0.9rem', fontWeight: 'bold' }}>
                        Class: {user?.class_section}
                    </span>
                </div>

                {/* Exam Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '3rem' }}> {/* Increased gap */}
                    {exams.map((exam) => (
                        <div key={exam.id} className="card-custom" style={{ padding: '0', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid #e2e8f0' }}>

                            {/* Card Header */}
                            <div style={{ padding: '1.25rem 1.5rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: '700', color: '#475569', fontSize: '0.85rem', letterSpacing: '0.05em' }}>
                                    EXAM ID: #{exam.id}
                                </span>
                                <Badge bg={exam.is_completed ? "success" : "primary"} style={{ fontSize: '0.75rem', padding: '0.5em 1em' }}>
                                    {exam.is_completed ? "COMPLETED" : "UPCOMING"}
                                </Badge>
                            </div>

                            {/* Card Body */}
                            <div style={{ padding: '1.5rem', flex: 1 }}>
                                <h3 style={{ margin: '0 0 1rem 0', color: '#1e293b', fontWeight: '700', fontSize: '1.3rem' }}>
                                    {exam.title}
                                </h3>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', color: '#475569' }}>
                                        <div style={{ background: '#f1f5f9', padding: '0.5rem', borderRadius: '8px' }}>📅</div>
                                        <div>
                                            <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '600' }}>DATE & TIME</div>
                                            <div style={{ fontWeight: '500' }}>{new Date(exam.scheduled_time).toLocaleString()}</div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', color: '#475569' }}>
                                        <div style={{ background: '#f1f5f9', padding: '0.5rem', borderRadius: '8px' }}>⏱️</div>
                                        <div>
                                            <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '600' }}>DURATION</div>
                                            <div style={{ fontWeight: '500' }}>{exam.duration_minutes} Minutes</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Card Footer (Action) */}
                            <div style={{ padding: '1.25rem 1.5rem', background: 'white', borderTop: '1px solid #f1f5f9' }}>
                                {exam.is_completed ? (
                                    <div style={{
                                        padding: '0.75rem',
                                        background: '#ecfdf5',
                                        color: '#047857',
                                        borderRadius: '8px',
                                        textAlign: 'center',
                                        fontWeight: 'bold',
                                        border: '1px solid #a7f3d0',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                                    }}>
                                        <span>🏆</span> Score Achieved: {exam.score}
                                    </div>
                                ) : (
                                    <button
                                        className="btn-primary-custom"
                                        onClick={() => handleStartExam(exam)}
                                        style={{ width: '100%', padding: '0.8rem', fontSize: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
                                    >
                                        <span>🚀</span> Start Assessment
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Empty State */}
                    {exams.length === 0 && (
                        <div style={{
                            gridColumn: '1 / -1',
                            background: 'white',
                            borderRadius: '12px',
                            padding: '4rem',
                            textAlign: 'center',
                            border: '2px dashed #cbd5e1',
                            maxWidth: '600px',
                            margin: '0 auto'
                        }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: '0.5' }}>📭</div>
                            <h3 style={{ color: '#1e293b', fontWeight: '700' }}>No Active Exams Found</h3>
                            <p style={{ color: '#64748b', margin: '0.5rem 0 1.5rem 0' }}>
                                There are no exams scheduled for <strong>{user?.class_section}</strong> right now.
                            </p>
                            <button onClick={fetchExams} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', textDecoration: 'underline', cursor: 'pointer' }}>
                                Refresh List
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
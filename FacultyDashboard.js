import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Modal, Button, Table, Badge, Tabs, Tab } from 'react-bootstrap';
import '../App.css';

const FacultyDashboard = () => {
    const [exams, setExams] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [selectedExam, setSelectedExam] = useState(null);
    const [examStats, setExamStats] = useState({ results: [], questionCount: 0 });

    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        if (!user || user.role !== 'faculty') {
            navigate('/');
        } else {
            fetchExams();
        }
    }, []);

    const fetchExams = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/exams/faculty/${user.id}`);
            setExams(response.data);
        } catch (error) {
            console.error("Error fetching exams", error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/');
    };

    const handleDelete = async (examId) => {
        if (window.confirm("⚠️ WARNING: This will delete the exam and ALL student results permanently. Continue?")) {
            try {
                await axios.delete(`http://localhost:5000/api/exams/delete/${examId}`);
                alert("Exam deleted successfully.");
                fetchExams();
            } catch (error) {
                alert("Error deleting exam.");
            }
        }
    };

    const handleEditTime = async (exam) => {
        const currentDateTime = new Date(exam.scheduled_time);
        const offset = currentDateTime.getTimezoneOffset() * 60000;
        const localISOTime = new Date(currentDateTime.getTime() - offset).toISOString().slice(0, 16);

        const newTimeInput = prompt("Enter new Date/Time:", localISOTime.replace('T', ' '));

        if (newTimeInput) {
            try {
                const inputDate = new Date(newTimeInput);
                if (isNaN(inputDate.getTime())) {
                    alert("Invalid Date Format");
                    return;
                }
                const formattedTime = inputDate.toISOString().slice(0, 19).replace('T', ' ');

                await axios.put(`http://localhost:5000/api/exams/update/${exam.id}`, {
                    title: exam.title,
                    duration_minutes: exam.duration_minutes,
                    scheduled_time: formattedTime
                });

                alert("✅ Schedule updated!");
                fetchExams();
            } catch (err) {
                alert("❌ Failed to update time.");
            }
        }
    };

    const handleViewDetails = async (exam) => {
        setSelectedExam(exam);
        try {
            const res = await axios.get(`http://localhost:5000/api/exams/stats/${exam.id}`);
            setExamStats(res.data);
            setShowModal(true);
        } catch (error) {
            alert("Error loading details");
        }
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
                            Examination Management Portal
                        </h1>
                        <p style={{ color: '#64748b', margin: '0.2rem 0 0', fontSize: '1.1rem' }}>
                            Welcome back, <span style={{ color: '#0f172a', fontWeight: '600' }}>{user?.full_name}</span> 👋
                        </p>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        className="btn-primary-custom"
                        style={{ width: 'auto', padding: '0.8rem 2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        onClick={() => navigate('/create-exam')}
                    >
                        <span>➕</span> Create New Exam
                    </button>
                    <button
                        onClick={handleLogout}
                        style={{
                            padding: '0.8rem 1.5rem',
                            background: 'white',
                            color: '#64748b',
                            border: '1px solid #cbd5e1',
                            borderRadius: '0.5rem',
                            fontWeight: '600',
                            cursor: 'pointer'
                        }}
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* --- MAIN CONTENT AREA --- */}
            <div style={{ padding: '3rem' }}>

                {/* Section Title */}
                <div style={{ marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <h2 style={{ color: '#334155', fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>Dashboard Overview</h2>
                    <span style={{ background: '#e2e8f0', padding: '0.2rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold', color: '#475569' }}>
                        {exams.length} Active Exams
                    </span>
                </div>

                {/* Exam Grid */}
                {exams.length === 0 ? (
                    // --- EMPTY STATE ---
                    <div style={{
                        background: 'white',
                        borderRadius: '12px',
                        padding: '4rem',
                        textAlign: 'center',
                        border: '2px dashed #cbd5e1',
                        maxWidth: '800px',
                        margin: '0 auto'
                    }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1.5rem', opacity: '0.8' }}>📝</div>
                        <h3 style={{ color: '#1e293b', fontWeight: '700', marginBottom: '0.5rem' }}>No Exams Created Yet</h3>
                        <p style={{ color: '#64748b', fontSize: '1.1rem', maxWidth: '500px', margin: '0 auto 2rem auto' }}>
                            Your dashboard is empty. Start by creating a new assessment for your students. It only takes a minute!
                        </p>
                        <button
                            className="btn-primary-custom"
                            style={{ width: 'auto', padding: '0.8rem 2.5rem' }}
                            onClick={() => navigate('/create-exam')}
                        >
                            Create Your First Exam
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '3rem' }}> {/* Increased gap */}
                        {exams.map((exam) => (
                            <div key={exam.id} className="card-custom" style={{ padding: '0', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid #e2e8f0' }}>

                                {/* Card Header */}
                                <div style={{ padding: '1.25rem 1.5rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Badge bg="primary" style={{ fontSize: '0.85rem', padding: '0.5em 1em', fontWeight: '600' }}>{exam.class_section}</Badge>
                                    <button onClick={() => handleDelete(exam.id)} style={{ border: 'none', background: 'transparent', color: '#ef4444', fontSize: '1.1rem', cursor: 'pointer', opacity: '0.7', transition: 'opacity 0.2s' }} title="Delete Exam">
                                        🗑️
                                    </button>
                                </div>

                                {/* Card Body */}
                                <div style={{ padding: '1.5rem', flex: 1 }}>
                                    <h3 style={{ margin: '0 0 0.75rem 0', color: '#1e293b', fontWeight: '700', fontSize: '1.3rem' }}>{exam.title}</h3>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: '#475569' }}>
                                        <span>📅</span>
                                        <span style={{ fontWeight: '500' }}>{new Date(exam.scheduled_time).toLocaleString()}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#475569' }}>
                                        <span>⏱️</span>
                                        <span>{exam.duration_minutes} Minutes Duration</span>
                                    </div>
                                </div>

                                {/* Card Footer */}
                                <div style={{ padding: '1rem 1.5rem', background: 'white', borderTop: '1px solid #f1f5f9', display: 'flex', gap: '1rem' }}>
                                    <Button variant="outline-primary" style={{ flex: 1, fontWeight: '600' }} onClick={() => handleViewDetails(exam)}>
                                        📊 View Results
                                    </Button>
                                    <Button variant="light" style={{ flex: 1, border: '1px solid #e2e8f0', color: '#475569', fontWeight: '600' }} onClick={() => handleEditTime(exam)}>
                                        ✏️ Edit
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Results Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
                <Modal.Header closeButton>
                    <Modal.Title>{selectedExam?.title}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Tabs defaultActiveKey="results" className="mb-3">
                        <Tab eventKey="results" title={`Student Results (${examStats.results.length})`}>
                            {examStats.results.length === 0 ? (
                                <p className="text-center text-muted p-4">No submissions yet.</p>
                            ) : (
                                <Table striped bordered hover responsive>
                                    <thead style={{ background: '#f8fafc' }}><tr><th>Roll No</th><th>Student Name</th><th>Score</th><th>Submitted At</th></tr></thead>
                                    <tbody>
                                        {examStats.results.map((res, idx) => (
                                            <tr key={idx}>
                                                <td style={{ fontWeight: '600' }}>{res.username}</td>
                                                <td>{res.full_name}</td>
                                                <td style={{ fontWeight: 'bold', color: 'var(--success-color)' }}>{res.score}</td>
                                                <td style={{ color: '#64748b', fontSize: '0.9rem' }}>{new Date(res.submission_time).toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            )}
                        </Tab>
                        <Tab eventKey="overview" title="Exam Details">
                            <div style={{ padding: '1rem' }}>
                                <p><strong>Total Questions:</strong> {examStats.questionCount}</p>
                                <p><strong>Duration:</strong> {selectedExam?.duration_minutes} Minutes</p>
                                <p><strong>Created By:</strong> {user?.full_name}</p>
                            </div>
                        </Tab>
                    </Tabs>
                </Modal.Body>
                <Modal.Footer><Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button></Modal.Footer>
            </Modal>
        </div>
    );
};

export default FacultyDashboard;
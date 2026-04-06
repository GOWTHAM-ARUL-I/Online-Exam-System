import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../App.css';

const CreateExam = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    
    const [examData, setExamData] = useState({
        title: '',
        description: '',
        class_section: 'ECE-A',
        duration_minutes: 60,
        scheduled_time: '',
        created_by: user?.id
    });

    const handleChange = (e) => {
        setExamData({ ...examData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post('http://localhost:5000/api/exams/create', examData);
            if (response.data.message === "Exam created successfully") {
                // SUCCESS: Navigate to the Add Questions page with the new Exam ID
                const newExamId = response.data.examId;
                navigate(`/add-questions/${newExamId}`); 
            }
        } catch (error) {
            alert("Error creating exam");
        }
    };

    return (
        <div className="container-fluid" style={{ alignItems: 'center', paddingTop: '3rem' }}>
            <div className="card-custom" style={{ width: '600px', padding: '2rem' }}>
                <h2 style={{ marginBottom: '1.5rem', color: 'var(--primary-color)' }}>📝 Create New Exam</h2>
                
                <form onSubmit={handleSubmit}>
                    {/* Exam Title */}
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Exam Title</label>
                        <input type="text" name="title" className="form-control-custom" placeholder="e.g. Signals & Systems Mid-Term" onChange={handleChange} required />
                    </div>

                    {/* Description */}
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Description (Optional)</label>
                        <textarea name="description" className="form-control-custom" placeholder="Topics covered..." onChange={handleChange} />
                    </div>

                    {/* Class & Duration Row */}
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Class Section</label>
                            <select name="class_section" className="form-control-custom" onChange={handleChange}>
                                <option value="ECE-A">ECE-A</option>
                                <option value="ECE-B">ECE-B</option>
                                <option value="ECE-C">ECE-C</option>
                                <option value="EEE-A">EEE-A</option>
                                <option value="MECH-A">MECH-A</option>
                            </select>
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Duration (Mins)</label>
                            <input type="number" name="duration_minutes" className="form-control-custom" defaultValue={60} onChange={handleChange} required />
                        </div>
                    </div>

                    {/* Date Time */}
                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Scheduled Date & Time</label>
                        <input type="datetime-local" name="scheduled_time" className="form-control-custom" onChange={handleChange} required />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button type="button" className="btn-primary-custom" style={{ background: '#cbd5e1', color: '#334155' }} onClick={() => navigate('/faculty-dashboard')}>Cancel</button>
                        <button type="submit" className="btn-primary-custom">Next: Add Questions</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateExam;
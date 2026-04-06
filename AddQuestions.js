import React, { useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import '../App.css';

const AddQuestions = () => {
    const { examId } = useParams(); // Get the ID from the URL
    const navigate = useNavigate();

    const [question, setQuestion] = useState({
        question_text: '',
        question_type: 'mcq', // Default is MCQ
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_answer: '',
        marks: 1
    });

    const handleChange = (e) => {
        setQuestion({ ...question, [e.target.name]: e.target.value });
    };

    const handleSaveQuestion = async (e) => {
        e.preventDefault();
        
        // Prepare data for backend
        const payload = {
            exam_id: examId,
            question_text: question.question_text,
            question_type: question.question_type,
            marks: question.marks,
            correct_answer: question.correct_answer,
            options: question.question_type === 'mcq' ? {
                a: question.option_a,
                b: question.option_b,
                c: question.option_c,
                d: question.option_d
            } : null
        };

        try {
            await axios.post('http://localhost:5000/api/exams/add-question', payload);
            alert("✅ Question Saved!");
            // Reset form for the next question
            setQuestion({
                ...question,
                question_text: '',
                option_a: '',
                option_b: '',
                option_c: '',
                option_d: '',
                correct_answer: ''
            });
        } catch (error) {
            alert("❌ Error saving question");
        }
    };

    return (
        <div className="container-fluid" style={{ alignItems: 'center', paddingTop: '2rem' }}>
            <div className="card-custom" style={{ width: '700px', padding: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ margin: 0, color: 'var(--primary-color)' }}>➕ Add Questions</h2>
                    <button className="btn-primary-custom" style={{ width: 'auto', background: 'var(--success-color)' }} onClick={() => navigate('/faculty-dashboard')}>
                        Finish & Save Exam
                    </button>
                </div>

                <form onSubmit={handleSaveQuestion}>
                    
                    {/* Question Type Selector */}
                    <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem' }}>
                        <div style={{ flex: 1 }}>
                            <label className="label-custom">Question Type</label>
                            <select name="question_type" className="form-control-custom" value={question.question_type} onChange={handleChange}>
                                <option value="mcq">Multiple Choice (MCQ)</option>
                                <option value="descriptive">Descriptive (Text)</option>
                            </select>
                        </div>
                        <div style={{ width: '100px' }}>
                            <label className="label-custom">Marks</label>
                            <input type="number" name="marks" className="form-control-custom" value={question.marks} onChange={handleChange} min="1" required />
                        </div>
                    </div>

                    {/* Question Text */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label className="label-custom">Question Text</label>
                        <textarea 
                            name="question_text" 
                            className="form-control-custom" 
                            rows="3" 
                            placeholder="Type your question here..." 
                            value={question.question_text}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* CONDITIONAL: Show Options ONLY if MCQ */}
                    {question.question_type === 'mcq' && (
                        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
                            <h4 style={{ margin: '0 0 1rem 0', color: '#64748b', fontSize: '0.9rem' }}>OPTIONS</h4>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <input type="text" name="option_a" className="form-control-custom" placeholder="Option A" value={question.option_a} onChange={handleChange} required />
                                <input type="text" name="option_b" className="form-control-custom" placeholder="Option B" value={question.option_b} onChange={handleChange} required />
                                <input type="text" name="option_c" className="form-control-custom" placeholder="Option C" value={question.option_c} onChange={handleChange} required />
                                <input type="text" name="option_d" className="form-control-custom" placeholder="Option D" value={question.option_d} onChange={handleChange} required />
                            </div>

                            <div style={{ marginTop: '1rem' }}>
                                <label className="label-custom">Correct Answer</label>
                                <select name="correct_answer" className="form-control-custom" value={question.correct_answer} onChange={handleChange} required>
                                    <option value="">Select Correct Option</option>
                                    <option value="a">Option A</option>
                                    <option value="b">Option B</option>
                                    <option value="c">Option C</option>
                                    <option value="d">Option D</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Button Row */}
                    <button type="submit" className="btn-primary-custom">
                        + Save & Add Another Question
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddQuestions;
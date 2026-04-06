import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import '../App.css';

const TakeExam = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({}); // Stores student choices { questionId: 'option_a' or 'text' }
    const [currentQIndex, setCurrentQIndex] = useState(0);
    const [submitted, setSubmitted] = useState(false);
    const [score, setScore] = useState(0);

    // Fetch Questions on Load
    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/student/exam-questions/${examId}`);
                if (response.data.length === 0) {
                    alert("No questions found for this exam!");
                    navigate('/student-dashboard');
                }
                setQuestions(response.data);
            } catch (error) {
                console.error("Error fetching questions", error);
            }
        };
        fetchQuestions();
    }, [examId, navigate]);

    // Handle Answer Selection / Typing
    const handleAnswerChange = (questionId, value) => {
        setAnswers(prev => ({ ...prev, [questionId]: value }));
    };

    // Helper to check if a question is answered
    const isAnswered = (questionId) => {
        const ans = answers[questionId];
        return ans && ans.trim().length > 0; // Checks for non-empty string
    };

    // Submit Logic
    const handleSubmitExam = async () => {
        if (!window.confirm("Are you sure you want to submit the test? You cannot go back.")) return;

        try {
            const response = await axios.post('http://localhost:5000/api/student/submit', {
                student_id: user.id,
                exam_id: examId,
                answers: answers
            });
            setSubmitted(true);
            setScore(response.data.score);
        } catch (error) {
            alert("Submission Failed");
        }
    };

    if (submitted) {
        return (
            <div className="container-fluid" style={{ alignItems: 'center', justifyContent: 'center', background: '#f0fdf4' }}>
                <div className="card-custom" style={{ textAlign: 'center', padding: '3rem', width: '500px', borderTop: '5px solid var(--success-color)' }}>
                    <h1 style={{ fontSize: '3rem', margin: 0 }}>🎉</h1>
                    <h2 style={{ color: 'var(--success-color)' }}>Exam Submitted!</h2>
                    <p style={{ fontSize: '1.2rem', color: '#334155' }}>You scored: <strong>{score}</strong></p>
                    <button className="btn-primary-custom" onClick={() => navigate('/student-dashboard')}>Back to Dashboard</button>
                </div>
            </div>
        );
    }

    if (questions.length === 0) return <div className="text-center p-5">Loading Questions...</div>;

    const currentQ = questions[currentQIndex];

    return (
        <div style={{ display: 'flex', height: '100vh', background: '#f8fafc', overflow: 'hidden' }}>
            
            {/* --- LEFT: Question Area --- */}
            <div style={{ flex: 3, padding: '3rem', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                
                {/* Header */}
                <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0, color: 'var(--primary-color)' }}>Question {currentQIndex + 1} of {questions.length}</h2>
                    <span style={{ background: '#e2e8f0', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 'bold' }}>
                        Marks: {currentQ.marks}
                    </span>
                </div>

                {/* Question Text */}
                <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
                    <p style={{ fontSize: '1.25rem', fontWeight: '500', margin: 0, lineHeight: '1.6', color: '#1e293b' }}>
                        {currentQ.question_text}
                    </p>
                </div>

                {/* Options / Input Area */}
                <div style={{ flex: 1 }}>
                    {currentQ.question_type === 'mcq' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {['a', 'b', 'c', 'd'].map((opt) => (
                                <label key={opt} 
                                    style={{ 
                                        padding: '1.2rem', border: '1px solid #e2e8f0', borderRadius: '12px', cursor: 'pointer',
                                        background: answers[currentQ.id] === opt ? '#eff6ff' : 'white',
                                        borderColor: answers[currentQ.id] === opt ? 'var(--primary-color)' : '#e2e8f0',
                                        boxShadow: answers[currentQ.id] === opt ? '0 0 0 2px var(--primary-color)' : 'none',
                                        transition: 'all 0.2s ease',
                                        display: 'flex', alignItems: 'center', fontSize: '1.1rem'
                                    }}
                                >
                                    <input 
                                        type="radio" 
                                        name={`q-${currentQ.id}`} 
                                        value={opt} 
                                        checked={answers[currentQ.id] === opt}
                                        onChange={() => handleAnswerChange(currentQ.id, opt)}
                                        style={{ marginRight: '1rem', accentColor: 'var(--primary-color)', transform: 'scale(1.2)' }}
                                    />
                                    {currentQ[`option_${opt}`]}
                                </label>
                            ))}
                        </div>
                    ) : (
                        <div>
                            <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#64748b'}}>Your Answer:</label>
                            <textarea 
                                className="form-control-custom" 
                                rows="8" 
                                placeholder="Type your detailed answer here..."
                                value={answers[currentQ.id] || ''}
                                onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
                                style={{ fontSize: '1.1rem', lineHeight: '1.6' }}
                            />
                            <p style={{fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.5rem'}}>
                                Word count: {answers[currentQ.id] ? answers[currentQ.id].split(' ').length : 0}
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer Navigation Buttons */}
                <div style={{ marginTop: 'auto', paddingTop: '2rem', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e2e8f0' }}>
                    <button 
                        className="btn-primary-custom" 
                        style={{ width: 'auto', background: '#94a3b8', visibility: currentQIndex === 0 ? 'hidden' : 'visible' }}
                        onClick={() => setCurrentQIndex(currentQIndex - 1)}
                    >
                        ← Previous
                    </button>
                    
                    {currentQIndex < questions.length - 1 ? (
                         <button 
                         className="btn-primary-custom" 
                         style={{ width: 'auto', paddingLeft: '2rem', paddingRight: '2rem' }}
                         onClick={() => setCurrentQIndex(currentQIndex + 1)}
                     >
                         Save & Next →
                     </button>
                    ) : (
                        <button 
                        className="btn-primary-custom" 
                        style={{ width: 'auto', background: 'var(--success-color)', paddingLeft: '2rem', paddingRight: '2rem' }}
                        onClick={handleSubmitExam}
                    >
                        Submit Final Exam
                    </button>
                    )}
                </div>
            </div>

            {/* --- RIGHT: Question Palette (Navigation Grid) --- */}
            <div style={{ flex: 1, background: 'white', borderLeft: '1px solid #e2e8f0', padding: '2rem', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: '#1e293b', fontWeight: '700' }}>Question Palette</h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', alignContent: 'start', flex: 1 }}>
                    {questions.map((q, index) => (
                        <button 
                            key={q.id}
                            onClick={() => setCurrentQIndex(index)}
                            style={{ 
                                height: '45px', width: '45px', 
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                borderRadius: '50%', fontWeight: 'bold', cursor: 'pointer', border: 'none',
                                
                                // Dynamic Styling Logic
                                background: isAnswered(q.id) ? 'var(--primary-color)' : '#f1f5f9',
                                color: isAnswered(q.id) ? 'white' : '#64748b',
                                boxShadow: currentQIndex === index ? '0 0 0 3px #bfdbfe' : 'none',
                                transform: currentQIndex === index ? 'scale(1.1)' : 'scale(1)',
                                transition: 'all 0.2s'
                            }}
                        >
                            {index + 1}
                        </button>
                    ))}
                </div>
                
                {/* Legend */}
                <div style={{ marginTop: 'auto', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <div style={{ width: '15px', height: '15px', borderRadius: '50%', background: 'var(--primary-color)', marginRight: '10px' }}></div>
                        <span style={{ fontSize: '0.9rem', color: '#475569' }}>Answered</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ width: '15px', height: '15px', borderRadius: '50%', background: '#f1f5f9', border: '1px solid #cbd5e1', marginRight: '10px' }}></div>
                        <span style={{ fontSize: '0.9rem', color: '#475569' }}>Not Answered</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TakeExam;
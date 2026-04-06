const express = require('express');
const router = express.Router();
const db = require('../db');

// 1. Get Exams for a Student's Class AND check if they completed it
// URL matches: /api/student/exams/ECE-A/5
router.get('/exams/:classSection/:studentId', (req, res) => {
    const { classSection, studentId } = req.params;
    
    // Debugging: Print what we received to the console
    console.log(`Fetching exams for Class: ${classSection}, Student ID: ${studentId}`);

    const sql = `
        SELECT e.*, 
        CASE WHEN r.id IS NOT NULL THEN 1 ELSE 0 END as is_completed,
        r.score
        FROM exams e 
        LEFT JOIN results r ON e.id = r.exam_id AND r.student_id = ?
        WHERE e.class_section = ? 
        ORDER BY e.scheduled_time DESC
    `;

    db.query(sql, [studentId, classSection], (err, results) => {
        if (err) {
            console.error("Database Error:", err);
            return res.status(500).json({ error: "Database error" });
        }
        res.json(results);
    });
});

// 2. Get Questions for a specific Exam
router.get('/exam-questions/:examId', (req, res) => {
    const { examId } = req.params;
    const sql = `SELECT id, question_text, question_type, option_a, option_b, option_c, option_d, marks 
                 FROM questions WHERE exam_id = ?`;

    db.query(sql, [examId], (err, results) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json(results);
    });
});

// 3. Submit Exam
router.post('/submit', (req, res) => {
    const { student_id, exam_id, answers } = req.body; 

    const sql = "SELECT id, correct_answer, marks, question_type FROM questions WHERE exam_id = ?";
    
    db.query(sql, [exam_id], (err, questions) => {
        if (err) return res.status(500).json({ error: "Error fetching key" });

        let totalScore = 0;
        
        questions.forEach(q => {
            const studentAns = answers[q.id];
            if (studentAns) {
                if (q.question_type === 'mcq') {
                    if (studentAns === q.correct_answer) totalScore += q.marks;
                } else {
                    if (studentAns.length > 2) totalScore += q.marks; 
                }
            }
        });

        const insertSql = "INSERT INTO results (student_id, exam_id, score) VALUES (?, ?, ?)";
        db.query(insertSql, [student_id, exam_id, totalScore], (err, result) => {
            if (err) return res.status(500).json({ error: "Error saving result" });
            res.json({ message: "Exam Submitted!", score: totalScore });
        });
    });
});

module.exports = router;
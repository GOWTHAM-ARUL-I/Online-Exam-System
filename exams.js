const express = require('express');
const router = express.Router();
const db = require('../db');

// 1. Create a New Exam
router.post('/create', (req, res) => {
    const { title, description, class_section, duration_minutes, scheduled_time, created_by } = req.body;
    const sql = `INSERT INTO exams (title, description, class_section, duration_minutes, scheduled_time, created_by) 
                 VALUES (?, ?, ?, ?, ?, ?)`;

    db.query(sql, [title, description, class_section, duration_minutes, scheduled_time, created_by], (err, result) => {
        if (err) return res.status(500).json({ error: "Database error creating exam" });
        res.json({ message: "Exam created successfully", examId: result.insertId });
    });
});

// 2. Add a Question
router.post('/add-question', (req, res) => {
    const { exam_id, question_text, question_type, options, correct_answer, marks } = req.body;
    const option_a = options ? options.a : null;
    const option_b = options ? options.b : null;
    const option_c = options ? options.c : null;
    const option_d = options ? options.d : null;

    const sql = `INSERT INTO questions (exam_id, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer, marks) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.query(sql, [exam_id, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer, marks], (err, result) => {
        if (err) return res.status(500).json({ error: "Error saving question" });
        res.json({ message: "Question saved successfully!" });
    });
});

// 3. Get All Exams for Faculty
router.get('/faculty/:facultyId', (req, res) => {
    const facultyId = req.params.facultyId;
    const sql = "SELECT * FROM exams WHERE created_by = ? ORDER BY scheduled_time DESC";
    db.query(sql, [facultyId], (err, results) => {
        if (err) return res.status(500).json({ error: "Database error fetching exams" });
        res.json(results);
    });
});

// 4. Update Exam Details (FIXED TIMEZONE ISSUE)
router.put('/update/:examId', (req, res) => {
    const { examId } = req.params;
    const { title, duration_minutes, scheduled_time } = req.body;

    // We expect the frontend to send the exact string "YYYY-MM-DD HH:MM:SS"
    // So we just save it directly without conversion.
    const sql = "UPDATE exams SET title = ?, duration_minutes = ?, scheduled_time = ? WHERE id = ?";
    db.query(sql, [title, duration_minutes, scheduled_time, examId], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Database error updating exam" });
        }
        res.json({ message: "Exam Updated Successfully" });
    });
});

// 5. Delete Exam
router.delete('/delete/:examId', (req, res) => {
    const { examId } = req.params;
    db.query("DELETE FROM results WHERE exam_id = ?", [examId], (err) => {
        if (err) return res.status(500).json({ error: "Error deleting associated results" });
        db.query("DELETE FROM questions WHERE exam_id = ?", [examId], (err) => {
            if (err) return res.status(500).json({ error: "Error deleting associated questions" });
            db.query("DELETE FROM exams WHERE id = ?", [examId], (err) => {
                if (err) return res.status(500).json({ error: "Error deleting exam" });
                res.json({ message: "Exam deleted successfully" });
            });
        });
    });
});

// 6. Get Exam Statistics
router.get('/stats/:examId', (req, res) => {
    const { examId } = req.params;
    const sqlResults = `SELECT r.score, r.submission_time, u.full_name, u.username 
                        FROM results r JOIN users u ON r.student_id = u.id 
                        WHERE r.exam_id = ? ORDER BY r.score DESC`;
    const sqlQuestions = "SELECT COUNT(*) as count FROM questions WHERE exam_id = ?";

    db.query(sqlResults, [examId], (err, results) => {
        if (err) return res.status(500).json({ error: "Error fetching stats" });
        db.query(sqlQuestions, [examId], (err, qCount) => {
            if (err) return res.status(500).json({ error: "Error fetching q count" });
            res.json({ results: results, questionCount: qCount[0].count });
        });
    });
});

module.exports = router;
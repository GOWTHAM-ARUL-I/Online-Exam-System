const express = require('express');
const router = express.Router();
const db = require('../db'); // Go up one folder to find db.js

router.post('/login', (req, res) => {
    const { username, password, role } = req.body;

    // 1. Check if the user exists with that Role
    const sql = "SELECT * FROM users WHERE username = ? AND role = ?";
    
    db.query(sql, [username, role], (err, results) => {
        if (err) {
            return res.status(500).json({ error: "Database error" });
        }

        if (results.length === 0) {
            return res.status(401).json({ message: "User not found or wrong role!" });
        }

        const user = results[0];

        // 2. Simple Password Check (Direct comparison for your specific data)
        if (password !== user.password) {
            return res.status(401).json({ message: "Invalid Password!" });
        }

        // 3. Login Successful! Send back user info
        res.json({
            message: "Login Successful",
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                full_name: user.full_name,
                class_section: user.class_section // This is NULL for faculty, which is fine
            }
        });
    });
});

module.exports = router;
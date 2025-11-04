const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database connection
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'exam_system'
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Authentication routes
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        const connection = await pool.getConnection();
        const [users] = await connection.execute(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );
        
        connection.release();

        if (users.length === 0) {
            return res.json({ success: false, message: 'Invalid username or password' });
        }

        const user = users[0];
        
        // For demo purposes - in production, use bcrypt.compare()
        if (password === user.password) {
            const { password: _, ...userWithoutPassword } = user;
            res.json({ 
                success: true, 
                message: 'Login successful',
                user: userWithoutPassword
            });
        } else {
            res.json({ success: false, message: 'Invalid username or password' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.post('/api/register', async (req, res) => {
    try {
        const { full_name, username, email, password } = req.body;
        
        const connection = await pool.getConnection();
        
        // Check if user already exists
        const [existingUsers] = await connection.execute(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [username, email]
        );
        
        if (existingUsers.length > 0) {
            connection.release();
            return res.json({ success: false, message: 'Username or email already exists' });
        }

        // Insert new user
        await connection.execute(
            'INSERT INTO users (full_name, username, email, password, role) VALUES (?, ?, ?, ?, ?)',
            [full_name, username, email, password, 'student']
        );
        
        connection.release();
        res.json({ success: true, message: 'Registration successful' });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Exam routes
app.get('/api/exams', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        const [exams] = await connection.execute(
            'SELECT * FROM exams WHERE is_active = TRUE'
        );
        connection.release();
        res.json({ success: true, exams });
    } catch (error) {
        console.error('Error fetching exams:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.get('/api/exam/:id/questions', async (req, res) => {
    try {
        const examId = req.params.id;
        const connection = await pool.getConnection();
        
        const [questions] = await connection.execute(
            `SELECT q.*, o.id as option_id, o.option_text, o.is_correct 
             FROM questions q 
             LEFT JOIN options o ON q.id = o.question_id 
             WHERE q.exam_id = ?`,
            [examId]
        );
        
        connection.release();

        // Group questions with their options
        const groupedQuestions = [];
        questions.forEach(row => {
            let question = groupedQuestions.find(q => q.id === row.id);
            if (!question) {
                question = {
                    id: row.id,
                    exam_id: row.exam_id,
                    question_text: row.question_text,
                    question_type: row.question_type,
                    marks: row.marks,
                    options: []
                };
                groupedQuestions.push(question);
            }
            
            if (row.option_id) {
                question.options.push({
                    id: row.option_id,
                    option_text: row.option_text,
                    is_correct: row.is_correct
                });
            }
        });

        res.json({ success: true, questions: groupedQuestions });
    } catch (error) {
        console.error('Error fetching questions:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.post('/api/exam/submit', async (req, res) => {
    try {
        const { user_id, exam_id, answers } = req.body;
        const connection = await pool.getConnection();

        // Calculate score
        let correctAnswers = 0;
        for (const answer of answers) {
            const [result] = await connection.execute(
                `SELECT o.is_correct 
                 FROM options o 
                 WHERE o.id = ? AND o.question_id = ?`,
                [answer.selected_option_id, answer.question_id]
            );
            
            if (result.length > 0 && result[0].is_correct) {
                correctAnswers++;
            }

            // Save student answer
            await connection.execute(
                'INSERT INTO student_answers (user_id, question_id, selected_option_id, exam_id) VALUES (?, ?, ?, ?)',
                [user_id, answer.question_id, answer.selected_option_id, exam_id]
            );
        }

        const totalQuestions = answers.length;
        const percentage = totalQuestions > 0 ? ((correctAnswers / totalQuestions) * 100).toFixed(2) : 0;

        // Save result
        await connection.execute(
            'INSERT INTO results (user_id, exam_id, total_questions, correct_answers, score, percentage) VALUES (?, ?, ?, ?, ?, ?)',
            [user_id, exam_id, totalQuestions, correctAnswers, correctAnswers, percentage]
        );

        connection.release();

        res.json({
            success: true,
            result: {
                correct_answers: correctAnswers,
                total_questions: totalQuestions,
                score: correctAnswers,
                percentage: percentage
            }
        });
    } catch (error) {
        console.error('Error submitting exam:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Results routes
app.get('/api/user/:id/results', async (req, res) => {
    try {
        const userId = req.params.id;
        const connection = await pool.getConnection();
        const [results] = await connection.execute(
            `SELECT r.*, e.title as exam_title 
             FROM results r 
             JOIN exams e ON r.exam_id = e.id 
             WHERE r.user_id = ? 
             ORDER BY r.submitted_at DESC`,
            [userId]
        );
        connection.release();
        res.json({ success: true, results });
    } catch (error) {
        console.error('Error fetching results:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Admin routes
app.get('/api/admin/students', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        const [students] = await connection.execute(
            'SELECT COUNT(*) as count FROM users WHERE role = ?',
            ['student']
        );
        connection.release();
        res.json({ success: true, count: students[0].count });
    } catch (error) {
        console.error('Error fetching students count:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.get('/api/admin/results', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        const [results] = await connection.execute(
            `SELECT r.*, u.full_name, e.title as exam_title 
             FROM results r 
             JOIN users u ON r.user_id = u.id 
             JOIN exams e ON r.exam_id = e.id 
             ORDER BY r.submitted_at DESC`
        );
        connection.release();
        res.json({ success: true, results });
    } catch (error) {
        console.error('Error fetching admin results:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
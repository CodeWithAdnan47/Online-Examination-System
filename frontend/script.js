// Global variables
let currentUser = null;
let currentExam = null;
let examDuration = 0;
let timerInterval = null;
let userAnswers = {};

// Authentication functions
function showRegisterForm() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
}

function showLoginForm() {
    document.getElementById('registerForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
}

// Form submissions
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginFormElement');
    const registerForm = document.getElementById('registerFormElement');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            loginUser(username, password);
        });
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const fullName = document.getElementById('regFullName').value;
            const username = document.getElementById('regUsername').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            registerUser(fullName, username, email, password);
        });
    }

    // Check if user is logged in on protected pages
    const protectedPages = ['student-dashboard.html', 'admin.html', 'exam.html', 'results.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (protectedPages.includes(currentPage)) {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (!user) {
            window.location.href = 'index.html';
        }
    }
});

// API Functions
async function loginUser(username, password) {
    try {
        const response = await fetch('http://localhost:3001/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            if (data.user.role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'student-dashboard.html';
            }
        } else {
            showMessage(data.message || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showMessage('Connection error. Please try again.', 'error');
    }
}

async function registerUser(fullName, username, email, password) {
    try {
        const response = await fetch('http://localhost:3001/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ full_name: fullName, username, email, password })
        });

        const data = await response.json();
        
        if (data.success) {
            showMessage('Registration successful! Please login.', 'success');
            showLoginForm();
        } else {
            showMessage(data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showMessage('Connection error. Please try again.', 'error');
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentExam');
    window.location.href = 'index.html';
}

// Dashboard functions
function loadStudentDashboard() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user) {
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('userName').textContent = user.full_name;
    loadAvailableExams();
    loadRecentResults(user.id);
}

function loadAvailableExams() {
    fetch('http://localhost:3001/api/exams')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayExams(data.exams);
            } else {
                document.getElementById('examsGrid').innerHTML = '<div class="error">Error loading exams</div>';
            }
        })
        .catch(error => {
            console.error('Error loading exams:', error);
            document.getElementById('examsGrid').innerHTML = '<div class="error">Error loading exams</div>';
        });
}

function displayExams(exams) {
    const examsGrid = document.getElementById('examsGrid');
    
    if (exams.length === 0) {
        examsGrid.innerHTML = '<div class="no-exams">No exams available at the moment.</div>';
        return;
    }

    examsGrid.innerHTML = exams.map(exam => `
        <div class="exam-card">
            <h3>${exam.title}</h3>
            <p>${exam.description || 'No description available'}</p>
            <div class="exam-meta">
                <span>Duration: ${exam.duration_minutes} mins</span>
                <span>Marks: ${exam.total_marks}</span>
            </div>
            <button class="btn" onclick="startExam(${exam.id})">Start Exam</button>
        </div>
    `).join('');
}

function startExam(examId) {
    localStorage.setItem('currentExam', examId);
    window.location.href = 'exam.html';
}

function loadRecentResults(userId) {
    fetch(`http://localhost:3001/api/user/${userId}/results`)
        .then(response => response.json())
        .then(data => {
            if (data.success && data.results.length > 0) {
                displayRecentResults(data.results.slice(0, 3));
            }
        })
        .catch(error => {
            console.error('Error loading results:', error);
        });
}

function displayRecentResults(results) {
    const resultsSection = document.getElementById('recentResults');
    resultsSection.innerHTML = `
        <h3>Recent Results</h3>
        <div class="results-list">
            ${results.map(result => `
                <div class="result-item">
                    <strong>${result.exam_title}</strong>
                    <span>Score: ${result.score}/${result.total_questions}</span>
                    <span>Percentage: ${result.percentage}%</span>
                </div>
            `).join('')}
        </div>
    `;
}

// Exam functions
function loadExamPage() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const examId = localStorage.getItem('currentExam');
    
    if (!user || !examId) {
        window.location.href = 'index.html';
        return;
    }

    loadExamQuestions(examId);
}

function loadExamQuestions(examId) {
    fetch(`http://localhost:3001/api/exam/${examId}/questions`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayQuestions(data.questions);
                startTimer(30); // Default 30 minutes timer
            } else {
                showMessage('Error loading exam questions', 'error');
            }
        })
        .catch(error => {
            console.error('Error loading questions:', error);
            showMessage('Error loading exam questions', 'error');
        });
}

function displayQuestions(questions) {
    const container = document.getElementById('questionsContainer');
    
    container.innerHTML = questions.map((question, index) => `
        <div class="question">
            <h3>Question ${index + 1}</h3>
            <p>${question.question_text}</p>
            <div class="options">
                ${question.options.map(option => `
                    <div class="option" onclick="selectOption(${question.id}, ${option.id}, this)">
                        ${option.option_text}
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

function selectOption(questionId, optionId, element) {
    // Remove selected class from all options in this question
    const options = element.parentElement.querySelectorAll('.option');
    options.forEach(opt => opt.classList.remove('selected'));
    
    // Add selected class to clicked option
    element.classList.add('selected');
    
    // Store the answer
    userAnswers[questionId] = optionId;
}

function startTimer(minutes) {
    let timeLeft = minutes * 60;
    const timerElement = document.getElementById('timer');
    
    timerInterval = setInterval(() => {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            submitExam();
        }
        
        timeLeft--;
    }, 1000);
}

function submitExam() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const examId = localStorage.getItem('currentExam');
    
    if (!user || !examId) {
        showMessage('Error submitting exam', 'error');
        return;
    }

    const answers = Object.keys(userAnswers).map(questionId => ({
        question_id: parseInt(questionId),
        selected_option_id: userAnswers[questionId]
    }));

    if (answers.length === 0) {
        if (!confirm('You haven\'t answered any questions. Are you sure you want to submit?')) {
            return;
        }
    }

    fetch('http://localhost:3001/api/exam/submit', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            user_id: user.id,
            exam_id: parseInt(examId),
            answers: answers
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            localStorage.setItem('lastResult', JSON.stringify(data.result));
            window.location.href = 'results.html';
        } else {
            showMessage('Error submitting exam: ' + data.message, 'error');
        }
    })
    .catch(error => {
        console.error('Submit error:', error);
        showMessage('Error submitting exam', 'error');
    });
}

// Results functions
function loadResultsPage() {
    const result = JSON.parse(localStorage.getItem('lastResult'));
    
    if (!result) {
        window.location.href = 'student-dashboard.html';
        return;
    }

    document.getElementById('correctAnswers').textContent = result.correct_answers;
    document.getElementById('totalQuestions').textContent = result.total_questions;
    document.getElementById('score').textContent = result.score;
    document.getElementById('percentage').textContent = result.percentage + '%';
    document.getElementById('scoreCircle').textContent = result.percentage + '%';
}

// Admin functions
function loadAdminPanel() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!user || user.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('adminName').textContent = user.full_name;
    loadAdminResults();
}

function loadAdminResults() {
    fetch('http://localhost:3001/api/admin/results')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayAdminResults(data.results);
            }
        })
        .catch(error => {
            console.error('Error loading admin results:', error);
        });
}

function displayAdminResults(results) {
    const tableBody = document.getElementById('resultsTable');
    
    if (results.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No results available</td></tr>';
        return;
    }

    tableBody.innerHTML = results.map(result => `
        <tr>
            <td>${result.full_name}</td>
            <td>${result.exam_title}</td>
            <td>${result.correct_answers}/${result.total_questions}</td>
            <td>${result.percentage}%</td>
            <td>${new Date(result.submitted_at).toLocaleDateString()}</td>
        </tr>
    `).join('');
}

// Utility functions
function showMessage(message, type = 'info') {
    alert(message);
}
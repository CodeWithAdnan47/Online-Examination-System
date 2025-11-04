CREATE DATABASE IF NOT EXISTS exam_system;
USE exam_system;

-- Users table (students and admins)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('student', 'admin') DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Exams table
CREATE TABLE exams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    duration_minutes INT NOT NULL,
    total_marks INT NOT NULL,
    passing_marks INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Questions table
CREATE TABLE questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    exam_id INT,
    question_text TEXT NOT NULL,
    question_type ENUM('mcq', 'true_false') DEFAULT 'mcq',
    marks INT DEFAULT 1,
    FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
);

-- Options table for MCQ
CREATE TABLE options (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_id INT,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- Student answers table
CREATE TABLE student_answers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    question_id INT,
    selected_option_id INT,
    exam_id INT,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (question_id) REFERENCES questions(id),
    FOREIGN KEY (selected_option_id) REFERENCES options(id),
    FOREIGN KEY (exam_id) REFERENCES exams(id)
);

-- Results table
CREATE TABLE results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    exam_id INT,
    total_questions INT,
    correct_answers INT,
    score DECIMAL(5,2),
    percentage DECIMAL(5,2),
    time_taken_minutes INT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (exam_id) REFERENCES exams(id)
);

-- Insert sample data
INSERT INTO users (username, email, password, full_name, role) VALUES 
('admin', 'admin@exams.com', 'admin123', 'System Administrator', 'admin'),
('student1', 'student1@exams.com', 'student123', 'John Doe', 'student'),
('student2', 'student2@exams.com', 'student123', 'Jane Smith', 'student');

INSERT INTO exams (title, description, duration_minutes, total_marks, passing_marks) VALUES 
('Mathematics Basic Test', 'Basic mathematics questions covering arithmetic and algebra', 60, 100, 40),
('Science Quiz', 'General science knowledge test', 45, 100, 50);

-- Mathematics Exam Questions (23 total)
INSERT INTO questions (exam_id, question_text, question_type, marks) VALUES 
(1, 'What is 15 + 27?', 'mcq', 2),
(1, 'Solve for x: 2x + 5 = 15', 'mcq', 2),
(1, 'What is the area of a rectangle with length 8 and width 5?', 'mcq', 2),
(1, 'What is 144 ÷ 12?', 'mcq', 2),
(1, 'Calculate: 7 × 8 - 3 × 4', 'mcq', 2),
(1, 'What is 3/4 of 100?', 'mcq', 2),
(1, 'Solve: 5² + 3³', 'mcq', 2),
(1, 'What is the square root of 169?', 'mcq', 2),
(1, 'Convert 0.75 to fraction', 'mcq', 2),
(1, 'What is 15% of 200?', 'mcq', 2),
(1, 'Solve: (12 + 8) × 3 - 15', 'mcq', 2),
(1, 'What is the next number: 2, 4, 8, 16, ?', 'mcq', 2),
(1, 'Calculate the perimeter of a square with side 6cm', 'mcq', 2),
(1, 'What is 3.14 × 10?', 'mcq', 2),
(1, 'Solve: 100 - 45 + 23', 'mcq', 2),
(1, 'What is the average of 10, 20, 30, 40?', 'mcq', 2),
(1, 'Convert 2.5 hours to minutes', 'mcq', 2),
(1, 'What is 7 × 9?', 'mcq', 2),
(1, 'Solve: 48 ÷ 6 × 2', 'mcq', 2),
(1, 'What is 1/2 + 1/4?', 'mcq', 2),
(1, 'Calculate: 15 × 4 ÷ 3', 'mcq', 2),
(1, 'What is 25% of 80?', 'mcq', 2),
(1, 'Solve: 3 × (4 + 5) - 6', 'mcq', 2);

-- Science Exam Questions (25 total)
INSERT INTO questions (exam_id, question_text, question_type, marks) VALUES 
(2, 'Water boils at 100 degrees Celsius.', 'true_false', 2),
(2, 'The human body has 206 bones.', 'true_false', 2),
(2, 'Photosynthesis produces oxygen.', 'true_false', 2),
(2, 'The Earth revolves around the Moon.', 'true_false', 2),
(2, 'Sound travels faster in water than in air.', 'true_false', 2),
(2, 'Which planet is known as the Red Planet?', 'mcq', 2),
(2, 'What is the chemical symbol for gold?', 'mcq', 2),
(2, 'Which gas do plants absorb from the atmosphere?', 'mcq', 2),
(2, 'What is the largest organ in the human body?', 'mcq', 2),
(2, 'Which scientist developed the theory of relativity?', 'mcq', 2),
(2, 'What is the main component of the Sun?', 'mcq', 2),
(2, 'Which blood type is known as the universal donor?', 'mcq', 2),
(2, 'What is the speed of light in vacuum?', 'mcq', 2),
(2, 'Which element has the atomic number 1?', 'mcq', 2),
(2, 'What is the unit of electric current?', 'mcq', 2),
(2, 'Which planet has the most moons?', 'mcq', 2),
(2, 'What is the chemical formula for water?', 'mcq', 2),
(2, 'Which part of the plant conducts photosynthesis?', 'mcq', 2),
(2, 'What is the hardest natural substance on Earth?', 'mcq', 2),
(2, 'Which gas is most abundant in Earth atmosphere?', 'mcq', 2),
(2, 'What is the study of fossils called?', 'mcq', 2),
(2, 'Which vitamin is produced when human skin is exposed to sunlight?', 'mcq', 2),
(2, 'What is the largest mammal in the world?', 'mcq', 2),
(2, 'Which metal is liquid at room temperature?', 'mcq', 2),
(2, 'What is the main function of white blood cells?', 'mcq', 2);

-- Mathematics Exam Options
INSERT INTO options (question_id, option_text, is_correct) VALUES 
-- Math Q1
(1, '42', TRUE),
(1, '32', FALSE),
(1, '52', FALSE),
(1, '37', FALSE),

-- Math Q2
(2, '5', TRUE),
(2, '10', FALSE),
(2, '15', FALSE),
(2, '20', FALSE),

-- Math Q3
(3, '40', TRUE),
(3, '13', FALSE),
(3, '26', FALSE),
(3, '45', FALSE),

-- Math Q4
(4, '12', TRUE),
(4, '10', FALSE),
(4, '14', FALSE),
(4, '16', FALSE),

-- Math Q5
(5, '44', TRUE),
(5, '52', FALSE),
(5, '36', FALSE),
(5, '28', FALSE),

-- Math Q6
(6, '75', TRUE),
(6, '25', FALSE),
(6, '50', FALSE),
(6, '100', FALSE),

-- Math Q7
(7, '52', TRUE),
(7, '34', FALSE),
(7, '45', FALSE),
(7, '28', FALSE),

-- Math Q8
(8, '13', TRUE),
(8, '12', FALSE),
(8, '14', FALSE),
(8, '15', FALSE),

-- Math Q9
(9, '3/4', TRUE),
(9, '1/2', FALSE),
(9, '2/3', FALSE),
(9, '4/5', FALSE),

-- Math Q10
(10, '30', TRUE),
(10, '15', FALSE),
(10, '20', FALSE),
(10, '25', FALSE),

-- Math Q11
(11, '45', TRUE),
(11, '60', FALSE),
(11, '35', FALSE),
(11, '50', FALSE),

-- Math Q12
(12, '32', TRUE),
(12, '24', FALSE),
(12, '20', FALSE),
(12, '18', FALSE),

-- Math Q13
(13, '24cm', TRUE),
(13, '36cm', FALSE),
(13, '12cm', FALSE),
(13, '18cm', FALSE),

-- Math Q14
(14, '31.4', TRUE),
(14, '3.14', FALSE),
(14, '314', FALSE),
(14, '0.314', FALSE),

-- Math Q15
(15, '78', TRUE),
(15, '68', FALSE),
(15, '88', FALSE),
(15, '58', FALSE),

-- Math Q16
(16, '25', TRUE),
(16, '30', FALSE),
(16, '20', FALSE),
(16, '35', FALSE),

-- Math Q17
(17, '150', TRUE),
(17, '120', FALSE),
(17, '180', FALSE),
(17, '200', FALSE),

-- Math Q18
(18, '63', TRUE),
(18, '56', FALSE),
(18, '72', FALSE),
(18, '54', FALSE),

-- Math Q19
(19, '16', TRUE),
(19, '12', FALSE),
(19, '8', FALSE),
(19, '4', FALSE),

-- Math Q20
(20, '3/4', TRUE),
(20, '1/2', FALSE),
(20, '2/3', FALSE),
(20, '1/4', FALSE),

-- Math Q21
(21, '20', TRUE),
(21, '15', FALSE),
(21, '25', FALSE),
(21, '18', FALSE),

-- Math Q22
(22, '20', TRUE),
(22, '25', FALSE),
(22, '15', FALSE),
(22, '30', FALSE),

-- Math Q23
(23, '21', TRUE),
(23, '18', FALSE),
(23, '24', FALSE),
(23, '27', FALSE);

INSERT INTO options (question_id, option_text, is_correct) VALUES 
-- Q24: Water boils at 100 degrees Celsius
(24, 'True', TRUE),
(24, 'False', FALSE),

-- Q25: The human body has 206 bones
(25, 'True', TRUE),
(25, 'False', FALSE),

-- Q26: Photosynthesis produces oxygen
(26, 'True', TRUE),
(26, 'False', FALSE),

-- Q27: The Earth revolves around the Moon
(27, 'True', FALSE),
(27, 'False', TRUE),

-- Q28: Sound travels faster in water than in air
(28, 'True', TRUE),
(28, 'False', FALSE),

-- Science Q6 (Mars) - Question 29
(29, 'Mars', TRUE),
(29, 'Venus', FALSE),
(29, 'Jupiter', FALSE),
(29, 'Saturn', FALSE),

-- Science Q7 (Gold) - Question 30
(30, 'Au', TRUE),
(30, 'Ag', FALSE),
(30, 'Fe', FALSE),
(30, 'Cu', FALSE),

-- Science Q8 (Carbon dioxide) - Question 31
(31, 'Carbon dioxide', TRUE),
(31, 'Oxygen', FALSE),
(31, 'Nitrogen', FALSE),
(31, 'Hydrogen', FALSE),

-- Science Q9 (Skin) - Question 32
(32, 'Skin', TRUE),
(32, 'Liver', FALSE),
(32, 'Heart', FALSE),
(32, 'Brain', FALSE),

-- Science Q10 (Albert Einstein) - Question 33
(33, 'Albert Einstein', TRUE),
(33, 'Isaac Newton', FALSE),
(33, 'Galileo Galilei', FALSE),
(33, 'Stephen Hawking', FALSE),

-- Science Q11 (Hydrogen) - Question 34
(34, 'Hydrogen', TRUE),
(34, 'Helium', FALSE),
(34, 'Oxygen', FALSE),
(34, 'Carbon', FALSE),

-- Science Q12 (O-) - Question 35
(35, 'O-', TRUE),
(35, 'A+', FALSE),
(35, 'B-', FALSE),
(35, 'AB+', FALSE),

-- Science Q13 (299,792 km/s) - Question 36
(36, '299,792 km/s', TRUE),
(36, '150,000 km/s', FALSE),
(36, '450,000 km/s', FALSE),
(36, '1,000,000 km/s', FALSE),

-- Science Q14 (Hydrogen) - Question 37
(37, 'Hydrogen', TRUE),
(37, 'Oxygen', FALSE),
(37, 'Carbon', FALSE),
(37, 'Helium', FALSE),

-- Science Q15 (Ampere) - Question 38
(38, 'Ampere', TRUE),
(38, 'Volt', FALSE),
(38, 'Ohm', FALSE),
(38, 'Watt', FALSE),

-- Science Q16 (Saturn) - Question 39
(39, 'Saturn', TRUE),
(39, 'Jupiter', FALSE),
(39, 'Uranus', FALSE),
(39, 'Neptune', FALSE),

-- Science Q17 (H2O) - Question 40
(40, 'H2O', TRUE),
(40, 'CO2', FALSE),
(40, 'O2', FALSE),
(40, 'NaCl', FALSE),

-- Science Q18 (Leaf) - Question 41
(41, 'Leaf', TRUE),
(41, 'Root', FALSE),
(41, 'Stem', FALSE),
(41, 'Flower', FALSE),

-- Science Q19 (Diamond) - Question 42
(42, 'Diamond', TRUE),
(42, 'Gold', FALSE),
(42, 'Iron', FALSE),
(42, 'Platinum', FALSE),

-- Science Q20 (Nitrogen) - Question 43
(43, 'Nitrogen', TRUE),
(43, 'Oxygen', FALSE),
(43, 'Carbon dioxide', FALSE),
(43, 'Argon', FALSE),

-- Science Q21 (Paleontology) - Question 44
(44, 'Paleontology', TRUE),
(44, 'Geology', FALSE),
(44, 'Archaeology', FALSE),
(44, 'Biology', FALSE),

-- Science Q22 (Vitamin D) - Question 45
(45, 'Vitamin D', TRUE),
(45, 'Vitamin C', FALSE),
(45, 'Vitamin A', FALSE),
(45, 'Vitamin B12', FALSE),

-- Science Q23 (Blue whale) - Question 46
(46, 'Blue whale', TRUE),
(46, 'Elephant', FALSE),
(46, 'Giraffe', FALSE),
(46, 'Polar bear', FALSE),

-- Science Q24 (Mercury) - Question 47
(47, 'Mercury', TRUE),
(47, 'Gold', FALSE),
(47, 'Silver', FALSE),
(47, 'Copper', FALSE),

-- Science Q25 (Fight infection) - Question 48
(48, 'Fight infection', TRUE),
(48, 'Carry oxygen', FALSE),
(48, 'Clot blood', FALSE),
(48, 'Transport nutrients', FALSE);
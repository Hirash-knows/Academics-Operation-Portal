USE school_management;

-- Insert teachers first (no foreign key dependencies)
INSERT INTO teacher (tid, name, email, password, address, dob, phoneno) VALUES
(1, 'John Smith', 'john.smith@school.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '123 Teacher St', '1980-05-15', '1234567890'),
(2, 'Mary Johnson', 'mary.johnson@school.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '456 Faculty Ave', '1985-03-20', '2345678901'),
(3, 'Robert Wilson', 'robert.wilson@school.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '789 Education Rd', '1975-11-10', '3456789012');

-- Insert classes (depends on teachers)
INSERT INTO class (classid, class_teacherid, student_count) VALUES
(1, 1, 3),
(2, 2, 2),
(3, 3, 2);

-- Insert students (depends on classes)
INSERT INTO student (studentid, classid, name, email, password, address, dob, phoneno, parentname) VALUES
(1, 1, 'Test Student', 'test@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '123 Student Ave', '2000-01-15', '9876543210', 'Parent One'),
(2, 1, 'Jane Doe', 'jane.doe@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '456 Student Blvd', '2001-03-20', '8765432109', 'Parent Two'),
(3, 1, 'Mike Brown', 'mike.brown@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '789 Student Ln', '2000-07-25', '7654321098', 'Parent Three'),
(4, 2, 'Sarah Wilson', 'sarah.wilson@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '321 Student Rd', '2001-05-15', '6543210987', 'Parent Four'),
(5, 2, 'Tom Davis', 'tom.davis@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '654 Student Ct', '2000-11-30', '5432109876', 'Parent Five'),
(6, 3, 'Emma White', 'emma.white@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '987 Student Way', '2001-09-10', '4321098765', 'Parent Six'),
(7, 3, 'James Black', 'james.black@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '147 Student Dr', '2000-12-05', '3210987654', 'Parent Seven');

-- Insert subjects (depends on classes and teachers)
INSERT INTO subjects (subject_id, name, classid, teacherid) VALUES
(1, 'Mathematics', 1, 1),
(2, 'Science', 1, 2),
(3, 'English', 1, 3),
(4, 'Mathematics', 2, 1),
(5, 'Science', 2, 2),
(6, 'English', 2, 3),
(7, 'Mathematics', 3, 1),
(8, 'Science', 3, 2),
(9, 'English', 3, 3);

-- Insert attendance records (depends on students, classes, and teachers)
INSERT INTO attendance (studentid, classid, date, classteacherid, status, attendance_percentage) VALUES
(1, 1, CURDATE(), 1, 'present', 100),
(2, 1, CURDATE(), 1, 'present', 100),
(3, 1, CURDATE(), 1, 'present', 100),
(4, 2, CURDATE(), 2, 'present', 100),
(5, 2, CURDATE(), 2, 'absent', 80),
(6, 3, CURDATE(), 3, 'present', 100),
(7, 3, CURDATE(), 3, 'present', 100);

-- Insert marks (depends on students and subjects)
INSERT INTO marks (studentid, subjectid, examtype, marks, totalmarks, markspercentage) VALUES
(1, 1, 'Midterm', 85, 100, 85.00),
(1, 2, 'Midterm', 90, 100, 90.00),
(1, 3, 'Midterm', 88, 100, 88.00),
(2, 1, 'Midterm', 78, 100, 78.00),
(2, 2, 'Midterm', 85, 100, 85.00),
(2, 3, 'Midterm', 82, 100, 82.00),
(3, 1, 'Midterm', 92, 100, 92.00),
(3, 2, 'Midterm', 95, 100, 95.00),
(3, 3, 'Midterm', 90, 100, 90.00);

-- Insert timetable entries (depends on classes and subjects)
INSERT INTO timetable (id, classid, subjectid, starttime, endtime, dayofweek) VALUES
(1, 1, 1, '08:00:00', '09:00:00', 'Monday'),
(2, 1, 2, '09:00:00', '10:00:00', 'Monday'),
(3, 1, 3, '10:00:00', '11:00:00', 'Monday'),
(4, 2, 4, '08:00:00', '09:00:00', 'Monday'),
(5, 2, 5, '09:00:00', '10:00:00', 'Monday'),
(6, 2, 6, '10:00:00', '11:00:00', 'Monday'),
(7, 3, 7, '08:00:00', '09:00:00', 'Monday'),
(8, 3, 8, '09:00:00', '10:00:00', 'Monday'),
(9, 3, 9, '10:00:00', '11:00:00', 'Monday');

-- Insert docs (depends on classes and teachers)
INSERT INTO docs (class_id, docs, teacherid) VALUES
(1, 'Math_Notes_Class1.pdf', 1),
(1, 'Science_Notes_Class1.pdf', 2),
(1, 'English_Notes_Class1.pdf', 3),
(2, 'Math_Notes_Class2.pdf', 1),
(2, 'Science_Notes_Class2.pdf', 2),
(2, 'English_Notes_Class2.pdf', 3);

-- Insert fees (no foreign key dependencies)
INSERT INTO fee (feeid, transactonid, feetype, amount, date) VALUES
(1, 'TXN001', 'Tuition', 5000.00, CURDATE()),
(2, 'TXN002', 'Library', 500.00, CURDATE()),
(3, 'TXN003', 'Laboratory', 1000.00, CURDATE()),
(4, 'TXN004', 'Tuition', 5000.00, CURDATE()),
(5, 'TXN005', 'Library', 500.00, CURDATE()),
(6, 'TXN006', 'Laboratory', 1000.00, CURDATE()); 
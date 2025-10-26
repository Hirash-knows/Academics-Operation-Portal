USE school_management;

-- Insert subjects for teacher 1 (John Smith)
INSERT INTO subjects (subject_id, name, classid, teacherid) VALUES
(1, 'Mathematics', 1, 1),
(2, 'Physics', 2, 1);

-- Insert subjects for teacher 2
INSERT INTO subjects (subject_id, name, classid, teacherid) VALUES
(3, 'Chemistry', 3, 2),
(4, 'Biology', 1, 2); 
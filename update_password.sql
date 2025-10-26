USE school_management;

-- Update student passwords
UPDATE student 
SET password = '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu'
WHERE email IN ('test@student.com', 'jane.doe@student.com', 'mike.brown@student.com');

-- Update teacher passwords
UPDATE teacher 
SET password = '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu'
WHERE email IN ('john.smith@school.com', 'mary.johnson@school.com', 'robert.wilson@school.com'); 
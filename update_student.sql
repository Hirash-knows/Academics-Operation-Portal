USE school_management;

UPDATE student 
SET password = "$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu"
WHERE email = 'test@student.com'; 
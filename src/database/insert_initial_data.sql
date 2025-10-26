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

-- Insert all students (depends on classes)
INSERT INTO student (studentid, classid, name, email, password, address, dob, phoneno, parentname) VALUES
(1, 1, 'Test Student', 'test@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '123 Student Ave', '2000-01-15', '9876543210', 'Parent One'),
(2, 1, 'Jane Doe', 'jane.doe@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '456 Student Blvd', '2001-03-20', '8765432109', 'Parent Two'),
(3, 1, 'Mike Brown', 'mike.brown@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '789 Student Ln', '2000-07-25', '7654321098', 'Parent Three'),
(4, 2, 'Sarah Wilson', 'sarah.wilson@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '321 Student Rd', '2001-05-15', '6543210987', 'Parent Four'),
(5, 2, 'Tom Davis', 'tom.davis@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '654 Student Ct', '2000-11-30', '5432109876', 'Parent Five'),
(6, 3, 'Emma White', 'emma.white@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '987 Student Way', '2001-09-10', '4321098765', 'Parent Six'),
(8, 1, 'Alice Johnson', 'alice@student.com', '$2a$10$VZc3VWJG.uIQtSLoaTjy/.s6iqL2IbJBQH1JCS8rRqcrTTbKbLxvu', '123 Student St', '2005-01-15', '1234567890', 'Mr. Johnson'),
(9, 1, 'Bob Smith', 'bob@student.com', '$2a$10$VZc3VWJG.uIQtSLoaTjy/.s6iqL2IbJBQH1JCS8rRqcrTTbKbLxvu', '456 Student Ave', '2005-02-20', '2345678901', 'Mrs. Smith'),
(10, 2, 'Charlie Brown', 'charlie@student.com', '$2a$10$VZc3VWJG.uIQtSLoaTjy/.s6iqL2IbJBQH1JCS8rRqcrTTbKbLxvu', '789 Student Rd', '2004-03-25', '3456789012', 'Mr. Brown'),
(19, 3, 'Aaditya', 'aadtiyaa2@gmail.com', '$2a$10$NZuyI6iK1dprKAO.O2eCA.xn30G.nKBXNUEdKXn0IkzpzCZR3BI7W', 'Patna', '2002-01-12', '9871234562', 'Rajesh Kumar'); 
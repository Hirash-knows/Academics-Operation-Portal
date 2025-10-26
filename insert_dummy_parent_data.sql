USE school_management;

-- Insert dummy parent data
INSERT INTO parents (parentid, name, email, password, address, phoneno) VALUES
(1, 'Parent One', 'parent1@example.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '123 Parent St', '1112223333'),
(2, 'Parent Two', 'parent2@example.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu', '456 Parent Ave', '4445556666');

-- Link existing students to parents (replace student IDs and parent IDs as needed)
-- Assuming student IDs 1, 2, 3 are children of Parent One
UPDATE student SET parentid = 1 WHERE studentid IN (1, 2, 3);

-- Assuming student IDs 4, 5 are children of Parent Two
UPDATE student SET parentid = 2 WHERE studentid IN (4, 5); 
USE school_management;

DROP TABLE IF EXISTS student;

CREATE TABLE student (
  studentid int(11) NOT NULL,
  classid int(11) DEFAULT NULL,
  name varchar(100) DEFAULT NULL,
  email varchar(100) DEFAULT NULL,
  password varchar(255) DEFAULT NULL,
  address text DEFAULT NULL,
  dob date DEFAULT NULL,
  phoneno varchar(15) DEFAULT NULL,
  parentname varchar(100) DEFAULT NULL,
  PRIMARY KEY (studentid),
  UNIQUE KEY email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Insert test student with hashed password
INSERT INTO student (studentid, name, email, password) 
VALUES (1, 'Test Student', 'test@student.com', '$2a$10$wwGH8D2974quT5ohMYNnzOSicOjLYnGXne5t6BgjC1sMsoFOH6HKu'); 
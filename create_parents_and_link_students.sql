USE school_management;

-- Create parents table
CREATE TABLE parents (
    parentid INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    address TEXT,
    phoneno VARCHAR(15)
);

-- Add parentid column to student table and create a foreign key relationship
ALTER TABLE student
ADD COLUMN parentid INT,
ADD CONSTRAINT fk_student_parent
FOREIGN KEY (parentid) REFERENCES parents(parentid)
ON DELETE SET NULL; -- or ON DELETE CASCADE depending on desired behavior 
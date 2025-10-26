USE school_management;

-- Drop foreign key constraints first
ALTER TABLE attendance 
    DROP FOREIGN KEY IF EXISTS attendance_ibfk_2,  -- for classid
    DROP FOREIGN KEY IF EXISTS attendance_ibfk_3;  -- for classteacherid

-- Remove redundant columns from attendance table
ALTER TABLE attendance 
    DROP COLUMN classid,
    DROP COLUMN classteacherid;

-- Keep essential columns:
-- studentid (PK)
-- date (PK)
-- status (present/absent)
-- attendance_percentage (for quick statistics)

-- Make sure the remaining structure is correct
ALTER TABLE attendance
    MODIFY COLUMN studentid INT NOT NULL,
    MODIFY COLUMN date DATE NOT NULL,
    MODIFY COLUMN status ENUM('present', 'absent') NOT NULL DEFAULT 'absent',
    MODIFY COLUMN attendance_percentage DECIMAL(5,2) DEFAULT 0.00;

-- Ensure foreign key to student table is maintained
ALTER TABLE attendance
    ADD CONSTRAINT attendance_student_fk
    FOREIGN KEY (studentid) REFERENCES student(studentid); 
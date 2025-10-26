USE school_management;

-- First, drop the foreign key constraint if it exists
ALTER TABLE teacher DROP FOREIGN KEY IF EXISTS fk_teacher_class;

-- Remove the redundant columns from teacher table
ALTER TABLE teacher 
    DROP COLUMN classid,
    DROP COLUMN subjectid;

-- Make sure email is still unique
ALTER TABLE teacher
    MODIFY COLUMN email varchar(100) UNIQUE; 
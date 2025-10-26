USE school_management;

-- Add name column to class table
ALTER TABLE class ADD COLUMN name VARCHAR(50) NOT NULL DEFAULT '';

-- Update existing class names
UPDATE class SET name = CONCAT('Class ', classid) WHERE name = '';

-- Add new classes if they don't exist
INSERT IGNORE INTO class (classid, class_teacherid, student_count, name) VALUES
(1, 1, 30, 'Class 1'),
(2, 1, 25, 'Class 2'),
(3, 2, 28, 'Class 3'); 
USE school_management;

-- Insert timetable entries for Mathematics (subject 1) in Class 1
INSERT INTO timetable (subject_id, classid, day, period, starttime, endtime) VALUES
(1, 1, 'Monday', 1, '09:00:00', '10:00:00'),
(1, 1, 'Wednesday', 2, '10:00:00', '11:00:00'),
(1, 1, 'Friday', 3, '11:00:00', '12:00:00');

-- Insert timetable entries for Physics (subject 2) in Class 2
INSERT INTO timetable (subject_id, classid, day, period, starttime, endtime) VALUES
(2, 2, 'Tuesday', 1, '09:00:00', '10:00:00'),
(2, 2, 'Thursday', 2, '10:00:00', '11:00:00'); 
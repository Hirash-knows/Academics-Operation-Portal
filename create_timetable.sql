USE school_management;

DROP TABLE IF EXISTS timetable;

CREATE TABLE timetable (
    timetableid INT PRIMARY KEY AUTO_INCREMENT,
    subject_id INT,
    classid INT,
    day ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'),
    period INT,
    starttime TIME,
    endtime TIME,
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
    FOREIGN KEY (classid) REFERENCES class(classid)
); 
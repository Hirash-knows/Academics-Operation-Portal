USE school_management;

DROP TABLE IF EXISTS subjects;

CREATE TABLE subjects (
    subject_id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    classid INT,
    teacherid INT,
    FOREIGN KEY (classid) REFERENCES class(classid),
    FOREIGN KEY (teacherid) REFERENCES teacher(tid)
); 
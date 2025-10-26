USE school_management;

-- Create teacher table
CREATE TABLE teacher (
    tid INT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    address TEXT,
    dob DATE,
    phoneno VARCHAR(15)
);

-- Create class table
CREATE TABLE class (
    classid INT PRIMARY KEY,
    class_teacherid INT,
    student_count INT,
    FOREIGN KEY (class_teacherid) REFERENCES teacher(tid)
);

-- Create student table
CREATE TABLE student (
    studentid INT PRIMARY KEY,
    classid INT,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    address TEXT,
    dob DATE,
    phoneno VARCHAR(15),
    parentname VARCHAR(100),
    FOREIGN KEY (classid) REFERENCES class(classid)
);

-- Create subjects table
CREATE TABLE subjects (
    subject_id INT PRIMARY KEY,
    name VARCHAR(100),
    classid INT,
    teacherid INT,
    FOREIGN KEY (classid) REFERENCES class(classid),
    FOREIGN KEY (teacherid) REFERENCES teacher(tid)
);

-- Create attendance table
CREATE TABLE attendance (
    studentid INT,
    classid INT,
    date DATE,
    classteacherid INT,
    status ENUM('present', 'absent'),
    attendance_percentage DECIMAL(5,2),
    PRIMARY KEY (studentid, date),
    FOREIGN KEY (studentid) REFERENCES student(studentid),
    FOREIGN KEY (classid) REFERENCES class(classid),
    FOREIGN KEY (classteacherid) REFERENCES teacher(tid)
);

-- Create marks table
CREATE TABLE marks (
    studentid INT,
    subjectid INT,
    examtype VARCHAR(50),
    marks DECIMAL(5,2),
    totalmarks DECIMAL(5,2),
    markspercentage DECIMAL(5,2),
    PRIMARY KEY (studentid, subjectid, examtype),
    FOREIGN KEY (studentid) REFERENCES student(studentid),
    FOREIGN KEY (subjectid) REFERENCES subjects(subject_id)
);

-- Create timetable table
CREATE TABLE timetable (
    id INT PRIMARY KEY,
    classid INT,
    subjectid INT,
    starttime TIME,
    endtime TIME,
    dayofweek VARCHAR(10),
    FOREIGN KEY (classid) REFERENCES class(classid),
    FOREIGN KEY (subjectid) REFERENCES subjects(subject_id)
);

-- Create docs table
CREATE TABLE docs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    class_id INT,
    docs VARCHAR(255),
    teacherid INT,
    FOREIGN KEY (class_id) REFERENCES class(classid),
    FOREIGN KEY (teacherid) REFERENCES teacher(tid)
);

-- Create fee table
CREATE TABLE fee (
    feeid INT PRIMARY KEY,
    transactonid VARCHAR(50) UNIQUE,
    feetype VARCHAR(50),
    amount DECIMAL(10,2),
    date DATE
); 
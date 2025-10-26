USE school_management;

CREATE TABLE IF NOT EXISTS students (
    studentid INT PRIMARY KEY AUTO_INCREMENT,
    classid INT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    address TEXT,
    dob DATE,
    phoneno VARCHAR(15),
    rollno INT,
    parentname VARCHAR(100),
    FOREIGN KEY (classid) REFERENCES class(classid)
); 
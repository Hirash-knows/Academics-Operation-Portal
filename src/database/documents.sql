CREATE TABLE IF NOT EXISTS documents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    uploader_id INT NOT NULL,
    uploader_role ENUM('teacher', 'admin') NOT NULL,
    classid INT DEFAULT NULL,
    filename VARCHAR(255) NOT NULL,
    originalname VARCHAR(255) NOT NULL,
    mimetype VARCHAR(100) NOT NULL,
    size INT NOT NULL,
    uploadedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    -- Optionally, add FOREIGN KEY (classid) REFERENCES class(classid)
); 
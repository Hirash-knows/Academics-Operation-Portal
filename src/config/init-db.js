const fs = require('fs').promises;
const path = require('path');
const db = require('./database');

async function executeSqlFile(filePath) {
    try {
        const sqlContent = await fs.readFile(filePath, 'utf8');
        const statements = sqlContent
            .split(';')
            .filter(statement => statement.trim());
        
        for (const statement of statements) {
            if (statement.trim()) {
                await db.query(statement);
            }
        }
        console.log(`Successfully executed SQL file: ${filePath}`);
    } catch (error) {
        console.error(`Error executing SQL file ${filePath}:`, error);
        throw error;
    }
}

async function initializeDatabase() {
    try {
        // Path to your SQL files
        const sqlFilesPath = path.join(__dirname, '..', '..'); // Adjust path as needed
        
        // Execute only insert_students.sql
        await executeSqlFile(path.join(sqlFilesPath, 'insert_students.sql'));
        
        console.log('Student data insertion completed successfully');
    } catch (error) {
        console.error('Student data insertion failed:', error);
        process.exit(1);
    }
}

// Export the function to be used in other files
module.exports = {
    initializeDatabase
};

// If this file is run directly (node init-db.js)
if (require.main === module) {
    initializeDatabase();
} 
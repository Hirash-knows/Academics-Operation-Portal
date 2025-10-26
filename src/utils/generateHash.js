const bcrypt = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(query) {
    return new Promise((resolve) => {
        rl.question(query, resolve);
    });
}

async function generateHash() {
    try {
        const password = await question('Enter the password to hash: ');
        // Generate hash with salt rounds of 10
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('\nGenerated Hash:');
        console.log(hashedPassword);
        console.log('\nYou can use this hash in your SQL statements or database operations.');
    } catch (error) {
        console.error('Error generating hash:', error);
    } finally {
        rl.close();
    }
}

// Run the function
generateHash(); 
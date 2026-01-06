const mongoose = require('mongoose');
require('dotenv').config({ path: './src/.env' }); // Adjust path if needed

// Hardcode URI if dotenv fails or for safety in this script context
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/coding-lms';

const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB Connected for Reset...');
    } catch (err) {
        console.error('Connection Error:', err);
        process.exit(1);
    }
};

const resetDB = async () => {
    await connectDB();

    try {
        // Delete all data in the crucial collections
        const qRes = await mongoose.connection.collection('questions').deleteMany({});
        console.log(`Deleted ${qRes.deletedCount} questions.`);

        const sRes = await mongoose.connection.collection('questionsubmissions').deleteMany({});
        console.log(`Deleted ${sRes.deletedCount} submissions.`);

        console.log('Database reset complete.');
        process.exit(0);
    } catch (err) {
        console.error('Reset Failed:', err);
        process.exit(1);
    }
};

resetDB();

import mongoose from 'mongoose';
import Student from './models/Student.js';

const MONGODB_URI = 'mongodb://127.0.0.1:27017/libraryDB';

const seedStudents = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        const students = [
            { name: 'Rahul Sharma', studentClass: '10th A', rollNo: 'S101', schoolName: 'ST.CLARE' },
            { name: 'Priya Singh', studentClass: '10th B', rollNo: 'S102', schoolName: 'ST.CLARE' },
            { name: 'Amit Verma', studentClass: '9th C', rollNo: 'S103', schoolName: 'ST.CLARE' },
            { name: 'Sneha Kapur', studentClass: '12th A', rollNo: 'S104', schoolName: 'ST.CLARE' }
        ];

        await Student.deleteMany({});
        await Student.insertMany(students);
        console.log('✅ Students Seeded with School Name!');
        process.exit();
    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
};

seedStudents();

import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    studentClass: { type: String, required: true },
    rollNo: { type: String, required: true, unique: true },
    schoolName: { type: String, default: 'ST.CLARE' }
}, { timestamps: true });

const Student = mongoose.model('Student', studentSchema);
export default Student;

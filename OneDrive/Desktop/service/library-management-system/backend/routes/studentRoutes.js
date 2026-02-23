import express from 'express';
import Student from '../models/Student.js';

const router = express.Router();

// Add Student
router.post('/add', async (req, res) => {
    try {
        const student = new Student(req.body);
        await student.save();
        res.status(201).json(student);
    } catch (error) {
        res.status(400).json({ message: "Error adding student", error: error.message });
    }
});

// View Students List
router.get('/all', async (req, res) => {
    try {
        const students = await Student.find().sort({ name: 1 });
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: "Error fetching students", error: error.message });
    }
});

// Update Student
router.put('/update/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json(student);
    } catch (error) {
        res.status(400).json({ message: "Error updating student", error: error.message });
    }
});

// Delete Student
router.delete('/delete/:id', async (req, res) => {
    try {
        await Student.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Student deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting student", error: error.message });
    }
});

export default router;

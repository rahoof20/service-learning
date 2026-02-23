import express from 'express';
import Issue from '../models/Issue.js';
import Book from '../models/Book.js';
import Student from '../models/Student.js';

const router = express.Router();

// Issue Book
router.post('/issue', async (req, res) => {
    try {
        const { studentId, bookId } = req.body;

        const book = await Book.findById(bookId);
        if (!book || book.quantity <= 0) {
            return res.status(400).json({ message: "Book not available or out of stock" });
        }

        const issue = new Issue({
            student: studentId,
            book: bookId
        });

        await issue.save();

        // Auto reduce book quantity
        book.quantity -= 1;
        await book.save();

        res.status(201).json(issue);
    } catch (error) {
        res.status(400).json({ message: "Error issuing book", error: error.message });
    }
});

// Return Book
router.put('/return/:id', async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id);
        if (!issue || issue.status === 'Returned') {
            return res.status(400).json({ message: "Invalid issue record or book already returned" });
        }

        issue.status = 'Returned';
        issue.returnDate = new Date();
        await issue.save();

        // Increase book quantity
        const book = await Book.findById(issue.book);
        if (book) {
            book.quantity += 1;
            await book.save();
        }

        res.status(200).json(issue);
    } catch (error) {
        res.status(400).json({ message: "Error returning book", error: error.message });
    }
});

// Update Issue Record
router.put('/updateIssue/:id', async (req, res) => {
    try {
        const oldIssue = await Issue.findById(req.params.id);
        if (!oldIssue) return res.status(404).json({ message: "Issue record not found" });

        const { studentId, bookId, status, returnDate } = req.body;

        // If book changed, handle quantities
        if (bookId && bookId !== oldIssue.book.toString()) {
            // Restore quantity to old book
            const oldBook = await Book.findById(oldIssue.book);
            if (oldBook) {
                oldBook.quantity += 1;
                await oldBook.save();
            }

            // Reduce quantity from new book
            const newBook = await Book.findById(bookId);
            if (!newBook || newBook.quantity <= 0) {
                return res.status(400).json({ message: "New book not available" });
            }
            newBook.quantity -= 1;
            await newBook.save();

            oldIssue.book = bookId;
        }

        if (studentId) oldIssue.student = studentId;
        if (status) {
            // If status changing from Issued to Returned
            if (status === 'Returned' && oldIssue.status === 'Issued') {
                const book = await Book.findById(oldIssue.book);
                if (book) {
                    book.quantity += 1;
                    await book.save();
                }
                oldIssue.returnDate = new Date();
            }
            // If status changing from Returned to Issued (Undo return)
            if (status === 'Issued' && oldIssue.status === 'Returned') {
                const book = await Book.findById(oldIssue.book);
                if (book || book.quantity > 0) {
                    book.quantity -= 1;
                    await book.save();
                }
                oldIssue.returnDate = null;
            }
            oldIssue.status = status;
        }

        if (returnDate) oldIssue.returnDate = returnDate;

        await oldIssue.save();
        res.status(200).json(oldIssue);
    } catch (error) {
        res.status(400).json({ message: "Error updating issue record", error: error.message });
    }
});

// View All Issues (Dashboard)
router.get('/all', async (req, res) => {
    try {
        const issues = await Issue.find()
            .populate('student', 'name studentClass rollNo schoolName')
            .populate('book', 'title bookId')
            .sort({ createdAt: -1 });
        res.status(200).json(issues);
    } catch (error) {
        res.status(500).json({ message: "Error fetching issue records", error: error.message });
    }
});

export default router;

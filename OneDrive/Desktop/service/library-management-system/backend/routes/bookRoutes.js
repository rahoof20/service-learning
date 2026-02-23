import express from 'express';
import Book from '../models/Book.js';

const router = express.Router();

// Simple In-Memory Cache
let bookCache = {
    data: null,
    timestamp: 0,
    expiry: 60 * 1000 // 1 minute
};

const clearCache = () => {
    bookCache.data = null;
    bookCache.timestamp = 0;
};

// Add Book API
router.post('/add', async (req, res) => {
    try {
        const { bookId, title, author, language, quantity, category } = req.body;
        if (!bookId || !title || !author || !language || !quantity || !category) {
            return res.status(400).json({ message: "All fields are required" });
        }
        const newBook = new Book({ bookId, title, author, language, quantity, category });
        await newBook.save();
        clearCache();
        res.status(201).json({ message: "Book added successfully", book: newBook });
    } catch (error) {
        res.status(500).json({ message: "Error adding book", error: error.message });
    }
});

// Get Paginated Books API
router.get('/all', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Use cache if available and not expired (only for page 1 with default limit)
        if (page === 1 && limit === 10 && bookCache.data && (Date.now() - bookCache.timestamp < bookCache.expiry)) {
            return res.status(200).json(bookCache.data);
        }

        const books = await Book.find()
            .sort({ bookId: 1 })
            .skip(skip)
            .limit(limit)
            .select('bookId title author language quantity category')
            .lean();

        const total = await Book.countDocuments();
        const result = {
            books,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            totalBooks: total
        };

        // Cache the first page
        if (page === 1 && limit === 10) {
            bookCache.data = result;
            bookCache.timestamp = Date.now();
        }

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: "Error fetching books", error: error.message });
    }
});

// Search Book API with Pagination
router.get('/search/:query', async (req, res) => {
    try {
        const query = req.params.query;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const searchRegex = { $regex: query, $options: 'i' };

        const searchFilter = {
            $or: [
                { title: searchRegex },
                { author: searchRegex },
                { category: searchRegex }
            ]
        };

        const books = await Book.find(searchFilter)
            .sort({ bookId: 1 })
            .skip(skip)
            .limit(limit)
            .select('bookId title author language quantity category')
            .lean();

        const total = await Book.countDocuments(searchFilter);

        res.status(200).json({
            books,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            totalBooks: total
        });
    } catch (error) {
        res.status(500).json({ message: "Error searching books", error: error.message });
    }
});

// Delete Book API
router.delete('/delete/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const deletedBook = await Book.findByIdAndDelete(id);
        if (!deletedBook) {
            return res.status(404).json({ message: "Book not found" });
        }
        clearCache();
        res.status(200).json({ message: "Book deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting book", error: error.message });
    }
});

// Update Book API
router.put('/update/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const { bookId, title, author, language, quantity, category } = req.body;

        const updatedBook = await Book.findByIdAndUpdate(
            id,
            { bookId, title, author, language, quantity, category },
            { new: true, runValidators: true }
        );

        if (!updatedBook) {
            return res.status(404).json({ message: "Book not found" });
        }

        clearCache();
        res.status(200).json({ message: "Book updated successfully", book: updatedBook });
    } catch (error) {
        res.status(500).json({ message: "Error updating book", error: error.message });
    }
});

export default router;

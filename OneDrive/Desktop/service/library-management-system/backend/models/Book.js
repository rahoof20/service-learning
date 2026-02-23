import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
    bookId: { type: Number, required: true },
    title: { type: String, required: true },
    author: { type: String, required: true },
    language: { type: String, required: true },
    quantity: { type: Number, required: true },
    category: { type: String, required: true }
}, { timestamps: true });

bookSchema.index({ title: 'text', author: 'text', category: 'text' }, { language_override: 'dummy' });
bookSchema.index({ bookId: 1 });

const Book = mongoose.model('Book', bookSchema);

export default Book;

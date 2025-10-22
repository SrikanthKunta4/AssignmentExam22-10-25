const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const FILE_PATH = path.join(__dirname, 'books.json');

function readBooks() {
  try {
    const data = fs.readFileSync(FILE_PATH, 'utf-8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Error reading books file:', err.message);
    return [];
  }
}

function writeBooks(books) {
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(books, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to books file:', err.message);
  }
}

app.get('/books', (req, res) => {
  const books = readBooks();
  res.json(books);
});

app.get('/books/available', (req, res) => {
  const books = readBooks().filter(book => book.available === true);
  res.json(books);
});

app.post('/books', (req, res) => {
  const { title, author, available } = req.body;

  if (!title || !author || typeof available !== 'boolean') {
    return res.status(400).json({ error: 'Invalid book data.' });
  }

  const books = readBooks();
  const newId = books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1;
  const newBook = { id: newId, title, author, available };

  books.push(newBook);
  writeBooks(books);

  res.status(201).json(newBook);
});

app.put('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { title, author, available } = req.body;

  const books = readBooks();
  const bookIndex = books.findIndex(b => b.id === id);

  if (bookIndex === -1) {
    return res.status(404).json({ error: 'Book not found.' });
  }

  const book = books[bookIndex];
  if (title !== undefined) book.title = title;
  if (author !== undefined) book.author = author;
  if (available !== undefined) book.available = available;

  books[bookIndex] = book;
  writeBooks(books);

  res.json(book);
});

app.delete('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const books = readBooks();
  const newBooks = books.filter(b => b.id !== id);

  if (newBooks.length === books.length) {
    return res.status(404).json({ error: 'Book not found.' });
  }

  writeBooks(newBooks);
  res.json({ message: 'Book deleted successfully.' });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

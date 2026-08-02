/**
 * Author: Maxine Casillas
 * Date: 07/12/2026
 * File: app.js
 * Description: Express web server and API routes for the In-N-Out-Books application.
 */

const express = require('express');
const createError = require('http-errors');
const { compareSync } = require('bcryptjs');
const Ajv = require('ajv');
const books = require('../database/books');
const users = require('../database/users');
const Collection = require('../database/collection');

const app = express();
const bookCollection = new Collection(books);
const userCollection = new Collection(users);
const ajv = new Ajv();

app.use(express.json());

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>In-N-Out-Books</title>
    </head>
    <body>
      <h1>In-N-Out-Books</h1>
      <p>Your simple online bookstore for popular books, authors, and reading inspiration.</p>
    </body>
    </html>
  `);
});

/**
 * GET /api/books
 * Returns an array of books from the mock database.
 */
app.get('/api/books', (req, res, next) => {
  try {
    const allBooks = bookCollection.find();
    res.json(allBooks);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/books/:id
 * Returns one book matching the numeric id from the mock database.
 */
app.get('/api/books/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      throw createError(400, 'Input must be a number');
    }

    const book = bookCollection.findOne({ id });

    if (!book) {
      throw createError(404, 'Book not found');
    }

    res.json(book);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/books
 * Adds a new book to the mock database.
 */
app.post('/api/books', (req, res, next) => {
  try {
    const book = req.body;

    if (!book.title) {
      throw createError(400, 'Book title is required');
    }

    const allBooks = bookCollection.find();
    const newBook = {
      id: allBooks.length + 1,
      ...book
    };

    allBooks.push(newBook);

    res.status(201).json(newBook);
  } catch (err) {
    next(err);
  }
});


/**
 * PUT /api/books/:id
 * Updates one book matching the numeric id in the mock database.
 */
app.put('/api/books/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      throw createError(400, 'Input must be a number');
    }

    if (!req.body.title) {
      throw createError(400, 'Book title is required');
    }

    const book = bookCollection.findOne({ id });

    if (!book) {
      throw createError(404, 'Book not found');
    }

    book.title = req.body.title;
    book.author = req.body.author;
    book.genre = req.body.genre;

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/books/:id
 * Deletes one book matching the numeric id from the mock database.
 */
app.delete('/api/books/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      throw createError(400, 'Input must be a number');
    }

    const allBooks = bookCollection.find();
    const bookIndex = allBooks.findIndex((book) => book.id === id);

    if (bookIndex === -1) {
      throw createError(404, 'Book not found');
    }

    allBooks.splice(bookIndex, 1);

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/login
 * Authenticates a user by email address and password.
 */
app.post('/api/login', (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw createError(400, 'Bad Request');
    }

    const user = userCollection.findOne({ email });

    if (!user || !compareSync(password, user.password)) {
      throw createError(401, 'Unauthorized');
    }

    res.status(200).json({ message: 'Authentication successful' });
  } catch (err) {
    next(err);
  }
});


/**
 * POST /api/users/:email/verify-security-question
 * Verifies a user's saved security-question answers.
 */
app.post('/api/users/:email/verify-security-question', (req, res, next) => {
  try {
    const schema = {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        properties: {
          answer: { type: 'string' }
        },
        required: ['answer'],
        additionalProperties: false
      }
    };

    const validate = ajv.compile(schema);

    if (!validate(req.body)) {
      throw createError(400, 'Bad Request');
    }

    const user = userCollection.findOne({ email: req.params.email });

    if (!user || !Array.isArray(user.securityQuestions)) {
      throw createError(401, 'Unauthorized');
    }

    const answersMatch =
      req.body.length === user.securityQuestions.length &&
      req.body.every((item, index) => {
        return item.answer === user.securityQuestions[index].answer;
      });

    if (!answersMatch) {
      throw createError(401, 'Unauthorized');
    }

    res.status(200).json({
      message: 'Security questions successfully answered'
    });
  } catch (err) {
    next(err);
  }
});

app.use((req, res, next) => {
  next(createError(404, 'The requested page could not be found.'));
});

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    message: err.message,
    error: req.app.get('env') === 'development' ? err : {}
  });
});

module.exports = app;

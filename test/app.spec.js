/**
 * Author: Maxine Casillas
 * Date: 07/12/2026
 * File: app.spec.js
 * Description: Jest API tests for the In-N-Out-Books application.
 */

const request = require('supertest');
const app = require('../src/app');

describe('Chapter 5: API Tests', () => {
  test('Should return an array of books.', async () => {
    const response = await request(app).get('/api/books');

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test('Should return a single book.', async () => {
    const response = await request(app).get('/api/books/1');

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('id', 1);
    expect(response.body).toHaveProperty('title');
    expect(response.body).toHaveProperty('author');
  });

  test('Should return a 400 error if the id is not a number.', async () => {
    const response = await request(app).get('/api/books/abc');

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('message', 'Input must be a number');
  });

  test('Should return a 201-status code when adding a new book.', async () => {
    const response = await request(app)
      .post('/api/books')
      .send({
        title: 'Dracula',
        author: 'Bram Stoker',
        genre: 'Gothic Fiction'
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('title', 'Dracula');
    expect(response.body).toHaveProperty('author', 'Bram Stoker');
    expect(response.body).toHaveProperty('genre', 'Gothic Fiction');
  });

  test('Should return a 400-status code when adding a new book with missing title.', async () => {
    const response = await request(app)
      .post('/api/books')
      .send({
        author: 'Bram Stoker',
        genre: 'Gothic Fiction'
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('message', 'Book title is required');
  });

  test('Should return a 204-status code when deleting a book.', async () => {
    const response = await request(app).delete('/api/books/1');

    expect(response.status).toBe(204);
  });

  test('Should update a book and return a 204-status code.', async () => {
    const response = await request(app)
      .put('/api/books/2')
      .send({
        title: 'The Two Towers',
        author: 'J.R.R. Tolkien',
        genre: 'Fantasy'
      });

    expect(response.status).toBe(204);
  });

  test('Should return a 400-status code when using a non-numeric id.', async () => {
    const response = await request(app)
      .put('/api/books/abc')
      .send({
        title: 'The Two Towers',
        author: 'J.R.R. Tolkien',
        genre: 'Fantasy'
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('message', 'Input must be a number');
  });

  test('Should return a 400-status code when updating a book with a missing title.', async () => {
    const response = await request(app)
      .put('/api/books/2')
      .send({
        author: 'J.R.R. Tolkien',
        genre: 'Fantasy'
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('message', 'Book title is required');
  });

});

describe('Chapter 7: API Tests', () => {
  test('It should log a user in and return a 200-status with Authentication successful message.', async () => {
    const response = await request(app)
      .post('/api/login')
      .send({
        email: 'maxine@example.com',
        password: 'password123'
      });

    expect(response.status).toEqual(200);
    expect(response.body.message).toEqual('Authentication successful');
  });

  test('It should return a 401-status code with Unauthorized message when logging in with incorrect credentials.', async () => {
    const response = await request(app)
      .post('/api/login')
      .send({
        email: 'maxine@example.com',
        password: 'incorrect-password'
      });

    expect(response.status).toEqual(401);
    expect(response.body.message).toEqual('Unauthorized');
  });

  test('It should return a 400-status code with Bad Request when missing email or password.', async () => {
    const response = await request(app)
      .post('/api/login')
      .send({
        email: 'maxine@example.com'
      });

    expect(response.status).toEqual(400);
    expect(response.body.message).toEqual('Bad Request');
  });
});


describe('Chapter 8: API Tests', () => {
  test('It should return a 200 status with Security questions successfully answered message.', async () => {
    const response = await request(app)
      .post('/api/users/maxine@example.com/verify-security-question')
      .send([
        { answer: 'blue' },
        { answer: 'luna' },
        { answer: 'new york' }
      ]);

    expect(response.status).toEqual(200);
    expect(response.body.message).toEqual('Security questions successfully answered');
  });

  test('It should return a 400 status code with Bad Request message when the request body fails ajv validation.', async () => {
    const response = await request(app)
      .post('/api/users/maxine@example.com/verify-security-question')
      .send([
        { response: 'blue' }
      ]);

    expect(response.status).toEqual(400);
    expect(response.body.message).toEqual('Bad Request');
  });

  test('It should return a 401 status code with Unauthorized message when the security questions are incorrect.', async () => {
    const response = await request(app)
      .post('/api/users/maxine@example.com/verify-security-question')
      .send([
        { answer: 'red' },
        { answer: 'wrong' },
        { answer: 'wrong' }
      ]);

    expect(response.status).toEqual(401);
    expect(response.body.message).toEqual('Unauthorized');
  });
});

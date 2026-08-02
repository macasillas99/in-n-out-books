/**
 * Author: Maxine Casillas
 * Date: 07/20/2026
 * File: users.js
 * Description: Mock user records for the In-N-Out-Books application.
 */

const bcrypt = require('bcryptjs');

const users = [
  {
    id: 1,
    email: 'maxine@example.com',
    password: bcrypt.hashSync('password123', 10),
    securityQuestions: [
      { answer: 'blue' },
      { answer: 'luna' },
      { answer: 'new york' }
    ]
  }
];

module.exports = users;

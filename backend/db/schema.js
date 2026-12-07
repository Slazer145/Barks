import db from "./db.js";

async function createUsersTable() {
    const queryText = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      username VARCHAR(50) UNIQUE NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      bio TEXT,
      avatar VARCHAR(255),
      created_at TIMESTAMPTZ DEFAULT NOW());
      `;

    try {
        await db.query(queryText);
        console.log('Table "users" created successfully.');
    } catch (err) {
        console.error('Error creating table:', err);
    }
};

async function createLikesTable() {
    const queryText = `
    CREATE TABLE IF NOT EXISTS likes (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id) ON DELETE CASCADE,
      bark_id INT REFERENCES barks(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ DEFAULT NOW());
      `;

    try {
        await db.query(queryText);
        console.log('Table "likes" created successfully.');
    } catch (err) {
        console.error('Error creating table:', err);
    }
}

async function createCommentsTable() {
    const queryText = `
    CREATE TABLE IF NOT EXISTS comments (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id) ON DELETE CASCADE,
      bark_id INT REFERENCES barks(id) ON DELETE CASCADE,
      parent_comment_id TEXT DEFAULT NULL,
      content TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW());
      `;

    try {
        await db.query(queryText);
        console.log('Table "comments" created successfully.');
    } catch (err) {
        console.error('Error creating table:', err);
    }
}

async function createBarksTable() {
    const queryText = `
    CREATE TABLE IF NOT EXISTS barks (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id) ON DELETE CASCADE,
      text VARCHAR(255),
      image VARCHAR(255),
      likes_count INT DEFAULT 0,
      comments_count INT DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW());
      `;

    try {
        await db.query(queryText);
        console.log('Table "barks" created successfully.');
    } catch (err) {
        console.error('Error creating table:', err);
    }
}

createUsersTable();
createLikesTable();
createCommentsTable();
createBarksTable();
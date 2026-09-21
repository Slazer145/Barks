import express from "express";
import cors from "cors";
import db from "./db/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const app = express();

app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key';

app.get("/bark", async (req, res) => {
    try {
        const query = `SELECT barks.id, name, username, text, likes_count, barks.created_at, comments_count FROM barks
    INNER JOIN users ON barks.user_id = users.id`;
        const data = (await db.query(query)).rows;
        return res.status(200).json({
            message: 'Fetch successful',
            data
        });

    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
});

app.post("/bark", async (req, res) => {
    try {
        console.log(req.body)
        const query = `INSERT INTO barks (user_id, text)
        VALUES ($1, $2)`;
        const data = await db.query(query, [req.body.id, req.body.post]);
        return res.status(200).json({
            message: "Bark posted",
            post: data.rows[0]
        })
    } catch (error) {
        console.error(error);
        return res.status(403).json({ error: "Couldn't post" })
    }
});

app.get("/users/:username", async (req, res) => {
    try {
        const user = await db.query(`SELECT * FROM users WHERE username = $1`, [req.params.username]);
        return res.status(200).json({
            message: "User fetched",
            user: user.rows[0]
        })
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
})

app.post("/auth/register", async (req, res) => {
    const { name, email, username, password } = req.body;
    if (!name || !username || !email || !password) {
        return res.status(400).json({
            error: 'All fields (name, username, email, password) are required.',
        });
    }
    try {

        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();
        const checkQuery = `
      SELECT username, email FROM users
      WHERE username = ($1) OR email = ($2)
      LIMIT 1;
    `;
        const checkResult = await db.query(checkQuery, [cleanUsername, cleanEmail]);

        if (checkResult.rows.length > 0) {
            const existing = checkResult.rows[0];
            if (existing.username === cleanUsername) {
                return res.status(409).json({ error: 'Username is already taken.' });
            }
            if (existing.email.toLowerCase() === cleanEmail.toLowerCase()) {
                return res.status(409).json({ error: 'Email is already registered.' });
            }
        }
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const insertQuery = `
      INSERT INTO users (name, username, email, password)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, username, email, bio, avatar, created_at;
    `;

        const values = [
            name.trim(),
            cleanUsername,
            cleanEmail,
            hashedPassword,
        ];

        const result = await db.query(insertQuery, values);

        return res.status(201).json({
            message: 'User registered successfully',
            user: result.rows[0],
        });
    } catch (error) {
        if (error.code === '23505') {
            const detail = error.detail || '';
            let field = 'Field';

            if (detail.includes('username')) field = 'Username';
            if (detail.includes('email')) field = 'Email';

            return res.status(409).json({
                error: `${field} is already in use.`,
            });
        }

        console.error('Registration error:', error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
});

app.post("/auth/login", async (req, res) => {
    const { indentifier, password } = req.body;
    if (!indentifier || !password) {
        return res.status(400).json({ error: 'Email/Username and Password are required.' })
    }

    const cleanindentifier = indentifier.trim().toLowerCase();

    try {
        const userQuery = `SELECT id, name, username, email, password, bio, avatar, created_at FROM users
    WHERE email = ($1) OR username = ($1) LIMIT 1`;

        const user = (await db.query(userQuery, [cleanindentifier])).rows[0];

        if (user.length === 0) {
            return res.status(401).json({ error: 'Invalid email/username.' });
        }

        console.log(password, user)
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid password.' });
        }
        const token = jwt.sign(
            {
                userId: user.id,
                username: user.username,
                email: user.email,
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                username: user.username,
                email: user.email,
                bio: user.bio,
                avatar: user.avatar,
                created_at: user.created_at,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
})

app.listen(3000, () => {
    console.log("Server is running on port http://localhost:3000");
});

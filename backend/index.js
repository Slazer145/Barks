import express from "express";
import cors from "cors";
import db from "./db/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const app = express();

app.use(cors({
    origin: '*',
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: '*',
}));
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key';

//Getting barks in the homepage
app.get("/bark", async (req, res) => {
    try {
        const query = `SELECT barks.id, name, username, text, likes_count, barks.created_at, comments_count FROM barks
    INNER JOIN users ON barks.user_id = users.id
    ORDER BY barks.created_at ASC`;
        const data = (await db.query(query)).rows;
        return res.status(200).json({
            message: 'Fetch successful',
            data: data
        });

    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
});

//Posting barks in the db
app.post("/bark", async (req, res) => {
    try {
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

//Getting a specific bark's comments
app.get("/bark/:bark_id/comments", async (req, res) => {
    try {
        const query = `SELECT users.username, users.name, comments.id, bark_id, parent_comment_id, content  FROM comments 
        INNER JOIN users ON user_id = users.id
        WHERE bark_id = $1`;
        const data = (await db.query(query, [req.params.bark_id])).rows;
        return res.status(200).json({
            message: "Comments fetched",
            comments: data
        });
    } catch (error) {
        console.error(error);
        return res.status(403).json({ error: "Coudn't get comments" })
    }
})

//Adding a comment
app.post("/bark/comment/post", async (req, res) => {
    try {
        const query1 = `INSERT INTO comments (user_id, bark_id, parent_comment_id, context)
        VALUES ($1, $2, $3, $4) RETURNING *`;
        const result = (await db.query(query1, [req.body.user_id, req.body.bark_id, req.body.parent_comment_id, req.body.context])).rows;
        const query2 = `UPDATE barks SET comments_count = comments_count + 1 WHERE id = $1`;
        await db.query(query2, [req.body.bark_id]);
        return res.status(201).json({
            message: 'Comment added successfully',
            comment: result,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Could not post comment" });
    }
})

//Giving like
app.post("/bark/liked", async (req, res) => {
    try {
        const query = `INSERT INTO like_record (user_id, bark_id) VALUES ($1, $2) RETURNING *`;
        await db.query(query, [req.body.user_id, req.body.bark_id]);
        try {
            const query2 = `UPDATE barks SET likes_count = likes_count + 1 WHERE id = $1`;
            await db.query(query2, [req.body.bark_id]);
            return res.status(201).json({
                message: 'Liked',
            });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: "Could not like bark" });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Could not like bark" });
    }
})

//Deleting like
app.delete("/bark/unliked", async (req, res) => {
    try {
        const query = `UPDATE barks SET likes_count = likes_count - 1 WHERE id = $1`;
        await db.query(query, [req.body.bark_id]);
        const query2 = `DELETE FROM like_record WHERE user_id = $1 AND bark_id = $2`;
        await db.query(query2, [req.body.user_id, req.body.bark_id]);
        return res.status(201).json({
            message: 'Like removed',
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Could not remove like on bark" });
    }
})

//Getting the posts user liked
app.get("/bark/:userId/likes", async (req, res) => {
    try {
        const query = `SELECT bark_id FROM like_record WHERE user_id = $1`;
        const data = (await db.query(query, [req.params.userId])).rows.map(row => row.bark_id);
        return res.status(201).json({ likes: data });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Could not fetch the likes of the user" })
    }
})


//Editing comment
app.patch("/bark/comment/edit", async (req, res) => {
    try {
        const query = `UPDATE comments SET content = $1 WHERE id = $2 RETURNING *`;
        const result = await db.query(query, [req.body.content, req.body.comment_id]);
        return res.status(201).json({
            message: 'Comment edited successfully',
            user: result.rows[0],
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Could not update comment count" });
    }
})

//Deleting comment
app.delete("/bark/comment/delete", async (req, res) => {
    try {
        const query = `DELETE FROM comments WHERE id = $1 RETURNING bark_id`;
        const bark_id = await db.query(query, [req.body.comment_id]);
        const query2 = `UPDATE barks SET comments_count = comments_count - 1 WHERE id = $1`;
        await db.query(query2, [bark_id]);
        return res.status(201).json({
            message: 'Comment deleted successfully'
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Could not delete comment " });
    }
})

//Getting user profile data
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

//Creating account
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

//Checking login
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

//Editing profile
app.patch("/profile/:userId/update", async (req, res) => {
    try {
        const query = `UPDATE users SET name = $1, username = $2, bio = $3 WHERE id = $4`;
        await db.query(query,
            [req.body.name,
            req.body.username,
            req.body.bio,
            req.body.id]
        );
        return res.status(201).json({
            message: "Profile updated"
        });
    } catch (err) {
        return res.status(500).json({
            error: `Internal srver error ${err}`
        })
    }
})

//Listening to port
app.listen(3000, () => {
    console.log("Server is running on port http://localhost:3000");
});

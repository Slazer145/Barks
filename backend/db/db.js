import pg from "pg";

const db = new pg.Client({
    user: "postgres",
    host: "localhost",
    database: "bark",
    password: "Slazer145",
    port: 5432
});

db.connect();

export default db;
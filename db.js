const { Pool } = require("pg");

const pool = new Pool({
  connectionString: "postgresql://vidyavox_user:M85epQJP17jhZIvZL8wRR1WYSXKDb1wF@dpg-d7f267navr4c73d9q0mg-a.virginia-postgres.render.com/vidyavox",
  ssl: { rejectUnauthorized: false }
});

module.exports = pool;
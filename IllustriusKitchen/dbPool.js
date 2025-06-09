const mysql = require('mysql');

const pool = mysql.createPool({
    connectionLimit: 10,
    host: "erxv1bzckceve5lh.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "rxtfdjz22soervs4",
    password: "ps4q1anmi08pbqhs",
    database: "crsqavo2xinzaa3k"
});

module.exports = pool;
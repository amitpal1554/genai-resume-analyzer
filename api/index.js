const connectToDB = require('../Backend/src/config/database');
const app = require('../Backend/src/app');

// Share the connection across concurrent requests on each warm instance.
let connection;
module.exports = async function handler(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    try {
        connection ??= connectToDB().catch(error => {
            connection = undefined;
            throw error;
        });
        await connection;
    } catch (error) {
        console.error('Database unavailable', error.code || error.name);
        res.statusCode = 503;
        return res.end('Database unavailable');
    }
    return app(req, res);
};

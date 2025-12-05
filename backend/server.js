const { app, server } = require('./App');
const dotenv = require('dotenv')
const connectDatabase = require('./database')

dotenv.config({ path: "backend/config/config.env" })
connectDatabase()
process.setMaxListeners(15);

const port = process.env.PORT || 8000;
const serverInstance = server.listen(port, () => {
    console.log(`Server is working on port ${port}`);
});

process.on('unhandledRejection', (err) => {
    console.log(`Error: ${err.message}`);
    console.log('Shutting down the server due to Unhandled Promise Rejection');
    serverInstance.close(() => {
        process.exit(1);
    });
});
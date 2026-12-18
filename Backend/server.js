require("dotenv").config();
const app = require("./src/app");
const connectToDB = require("./src/config/database");

const port = Number(process.env.PORT || 3001);

async function start() {
    await connectToDB();
    const server = app.listen(port, process.env.BIND_HOST, () => {
        console.log(`Server is running on port ${port}`);
    });
    server.on("error", (error) => {
        console.error("Could not start HTTP server:", error.code || error.name);
        process.exit(1);
    });
}

start().catch((error) => {
    console.error("Could not connect to MongoDB:", error.code || error.cause?.code || error.name);
    process.exit(1);
});

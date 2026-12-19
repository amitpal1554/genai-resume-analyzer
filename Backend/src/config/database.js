const mongoose = require("mongoose");
const dns = require("node:dns");

async function connectToDB() {
    const uri = process.env.MONGO_URI;
    // On Windows, Node may see only an inactive loopback DNS resolver.
    if (process.platform === "win32" && uri?.startsWith("mongodb+srv://") &&
        dns.getServers().join() === "127.0.0.1") {
        const host = new URL(uri).hostname;
        if (host.endsWith(".mongodb.net")) {
            try {
                await dns.promises.resolveSrv(`_mongodb._tcp.${host}`);
            } catch (error) {
                if (error.code !== "ECONNREFUSED") throw error;
                dns.setServers(["8.8.8.8", "8.8.4.4"]);
            }
        }
    }
    await mongoose.connect(uri);
    console.log("Connected to DB");
}

module.exports = connectToDB;

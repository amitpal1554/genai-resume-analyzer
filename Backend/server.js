
require("dotenv").config();
const app=require("./src/app");
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);



console.log(process.env.MONGO_URI);
const connectToDB=require("./src/config/database")
connectToDB()



// app.listen(3000,()=>{
//     console.log("Server is running on port 3000")
// })

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});



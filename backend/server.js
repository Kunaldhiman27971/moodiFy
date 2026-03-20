require("dotenv").config();  // Load environment variables from .env file
const app=require("./src/app") // Import the Express app from src/app.js
const connectToDB=require("./src/config/database")// Import the function to connect to the database
connectToDB();

app.listen(3000,()=>{ // Start the server on port 3000
    console.log("Server is running on port 3000")
})
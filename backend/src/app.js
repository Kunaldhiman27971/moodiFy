const express= require("express") // Import the Express framework
const cookieparser=require("cookie-parser") // Import the cookie-parser middleware to parse cookies in incoming requests


const app=express() // Create an instance of the Express application
app.use(express.json()); // Middleware to parse incoming JSON requests and make the data available in req.body
app.use(cookieparser()); // Middleware to parse cookies in incoming requests and make them available in req.cookies


/**
 * Routes
 */

const authRoutes=require("./routes/auth.routes")// Import the authentication routes
app.use("/api/auth",authRoutes) // Use the authentication routes for any requests that start with /api/auth

module.exports=app;

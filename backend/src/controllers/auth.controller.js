const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const blacklistModel = require("../models/blacklist.model")
const redis = require("../config/cache")


// Function for registring a new user.
async function registerUser(req, res) {
    const { username, email, password } = req.body;
    const isAlreadyRegistered = await userModel.findOne({
        $or: [
            { email },
            { username }
        ]
    })
    if (isAlreadyRegistered) {
        return res.status(400).json({
            message: "User with the same email or username already exists"
        })
    }
    const hash = await bcrypt.hash(password, 10)
    const user = await userModel.create({
        username,
        email,
        password: hash
    })
    const token = jwt.sign({
        id: user._id,
        username: user.username
    }, process.env.JWT_SECRET, {
        expiresIn: "3d"
    })
    res.cookie("token", token)
    return res.status(201).json({
        message: "User registered successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}


// Function for login.

async function loginUser(req, res) {
    const { email, password, username } = req.body;
    const user = await userModel.findOne({
        $or: [
            { email },
            { password }
        ]
    }).select("+password")
    if (!user) {
        return res.status(400).json({
            message: "Invalid credentials"
        })
    }
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
        return res.status(400).json({
            message: "Invalid credentials"
        })
    }
    const token = jwt.sign({
        id: user._id,
        username: user.username
    },
        process.env.JWT_SECRET,
        {
            expiresIn: "3d"
        })

    res.cookie("token", token)
    return res.status(200).json({
        message: "User logged in successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}


// Function for getme
async function getme(req, res) {
    const user = await userModel.findById(req.user.id)
    res.status(200).json({
        user,
        message: "User details fetched successfully"
    })
}



// Function for logout
async function logoutUser(req,res){
    const token=req.cookies.token
    res.clearCookie("token")
    // redis.set is used for setting a key-value pair in Redis. In this case, we are setting the token as the key and "blacklisted" as the value. This allows us to keep track of blacklisted tokens in Redis, which can be checked during authentication to prevent unauthorized access.
    await redis.set(token, Date.now().toString(),"EX",60*60)

    res.status(200).json({
        message:"User logged out successfully"
    })
}


/**
 * In this code, we have defined four functions: registerUser, loginUser, getme, and logoutUser. These functions handle user registration, login, fetching user details, and logout respectively. The functions interact with the userModel to perform database operations and use bcrypt for password hashing and jwt for token generation. The logout function also interacts with Redis to store blacklisted tokens.
 */

module.exports = {
    registerUser, loginUser, getme,logoutUser
} 
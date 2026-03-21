const express=require("express")
const router=express.Router();
const authController=require("../controllers/auth.controller")
const authMiddleware=require("../middleware/auth.middleware")

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */


router.post("/register",authController.registerUser)


/**
 * @route POST /api/auth/login
 * @desc Login a user
 * @access Public
 */
router.post("/login",authController.loginUser)

 
/**
 * @route GET /api/auth/get-me
 * @desc Get the logged in user's details
 * @access Private
 */
router.get("/get-me", authMiddleware.authUser,authController.getme)

/**
 * @route POST /api/auth/logout
 * @desc Logout a user
 * @access Private
 */

router.get("/logout",authController.logoutUser)

module.exports=router;
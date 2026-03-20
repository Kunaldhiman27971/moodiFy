const express=require("express")
const router=express.Router();
const authController=require("../controllers/auth.controller")

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */


router.post("/register",authController.registerUser)

router.post("/login",authController.loginUser)

module.exports=router;
const {Router}=require('express');
const authController=require("../controllers/auth.controller")

const authMiddleware=require("../middleware/auth.middleware")

const authRouter=Router();
authRouter.use('/oauth', require('./oauth.routes'));
authRouter.use(require('./password-reset.routes'));

/**
 * @route POST /api/auth/register
 * @description 
 * @acess Public
 */


authRouter.post("/register", authController.registerUserController
)





/**
 * @route POST /api/auth/login
 * @description login a user with  email and password 
 * @access Public
 */
authRouter.post("/login",authController.loginUserController)




/**
 * @route GET /api/auth/logout
 * @description logout a user and blacklist the token
 * @access Public
 */

authRouter.post("/logout",authController.logoutUserController)


/**
 * @route GET /api/auth/get-me
 * @description get the user details from the token
 * @access Private
 */




// authRouter.get("/get-me",authMiddleware,authController.getMeController)
 
authRouter.get("/get-me", authMiddleware.authUser, authController.getMeController);

module.exports=authRouter


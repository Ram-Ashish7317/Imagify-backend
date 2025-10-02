import express from 'express'
import User from "../models/user.js";
import { register,login,userCredits, paymentRazorpay,verifyRazorpay } from "../controllers/user.js";
import userAuth from '../middlewares/userAuth.js';



const router=express.Router();

router.post('/register',register);
router.post('/login',login)
router.get('/credits',userAuth,userCredits)
router.post('/pay-razor',userAuth,paymentRazorpay)
router.post('/verify-razor',verifyRazorpay)

export default router;
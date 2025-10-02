import express from 'express'
import { generateImage } from '../controllers/imageController.js'
import userAuth from '../middlewares/userAuth.js'



const router=express.Router()

router.post('/get-image',userAuth,generateImage)



export default router;
import User from '../models/user.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import userAuth from '../middlewares/userAuth.js'
import Razorpay from 'razorpay'
import Transaction from '../models/transaction.js'
import dotenv from 'dotenv'
dotenv.config()

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'something missing',
                success: false
            })
        }
        const user = await User.findOne({ email })
        if (user) {
            return res.status(400).json({
                message: 'user alrready registered',
                success: false
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name,
            email: email,
            password: hashedPassword
        })
        //console.log(newUser)
        const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: '7d' })
        return res.status(200).json({
            success: true,
            message: "user registered successfully",
            token,
            newUser
        })

    } catch (error) {
        return res.status(400).json({
            message: 'internal server error',
            success: false
        })

    }

}


export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: "something missing",
                success: false
            })
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                message: 'user with this email does not exist',
                success: false
            })
        }

        const matchPassword = await bcrypt.compare(password, user.password);
        if (!matchPassword) {
            return res.status(400).json({
                message: 'incorrect password',
                success: true
            })
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        return res.status(200).json({
            message: "user logged in",
            success: true,
            token
        })

    } catch (error) {
        return res.status(400).json({
            message: 'internal server error',
            success: false
        })
    }
}


export const userCredits = async (req, res) => {
    try {
        //const {userId}=req.body;
        const user = await User.findById(req.user.id);
        return res.status(200).json({
            success: true,
            credits: user.creditBalance,
            user: { name: user.name }
        })
    } catch (error) {
        return res.status(400).json({
            messsage: 'internal server error',
            success: false
        })
    }
}


const razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_SECRET_KEY
    
})

// console.log("Razorpay ID:", process.env.RAZORPAY_KEY_ID)
// console.log("Razorpay Secret:", process.env.RAZORPAY_SECRET_KEY)


export const paymentRazorpay = async (req, res) => {
    try {
        const {  planId } = req.body
        const userId = req.user.id;

        const userData = await User.findById(userId)

        if (!userId || !planId) {
            return res.json({
                message: 'missing details',
                success: false
            })
        }

        let credits, plan, amount, date
        switch (planId) {
            case 'Basic':
                plan = 'Basic'
                credits = 100
                amount= 10
                break;
            case 'Advanced':
                plan = 'Advanced'
                credits = 500
                amount= 50
                break;
            case 'Business':
                plan = 'Business'
                credits = 5000
                amount= 250
                break;
            default:
                return res.json({
                    success:false,
                    message:"plan not found"
                })
        }

        date=Date.now();
        const transactionData={
            userId,plan,amount, credits,date
        }

        const newTransaction=await Transaction.create(transactionData)

        const options={
            amount:amount*100,
            currency:process.env.CURRENCY,
            receipt:newTransaction._id

        }

        await razorpayInstance.orders.create(options,(error,order)=>{
            if(error){
                console.log(error)
                return res.json({
                    success:false,
                    message:"error"
                })
            }
            res.json({
                success:true,
                order
            })
        })

    } catch (error) {
        console.log(error)
        return res.json({
            success: false,
            message: error.message
        })
    }
}



export const verifyRazorpay=async(req,res)=>{
    try {
        const {razorpay_order_id}=req.body;
        const orderInfo=await razorpayInstance.orders.fetch(razorpay_order_id)
        if(orderInfo.status==='paid'){
            const transactionData=await Transaction.findById(orderInfo.receipt)
            if(transactionData.payment){
                return res.json({
                    success:false,
                    message:'payment failed'
                })
            }
            const userData=await User.findById(transactionData.userId)

            const creditBalance=userData.creditBalance+transactionData.credit

            await User.findByIdAndUpdate(userData._id,{creditBalance})

            await Transaction.findByIdAndUpdate(transactionData._id,{payment:true})

            res.json({
                success:true,
                message:'credits added'
            })
        }
        else{
            res.json({
                succes:false,
                message:'payment failed'
            })
        }
    } catch (error) {
        console.log(error)
        return res.json({
            message:'erro.message',
            success:false
        })
    }
}
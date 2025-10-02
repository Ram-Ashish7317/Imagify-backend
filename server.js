import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './config/mongoDB.js'
import userRoute from './routes/user.js'
import imageRoute from './routes/imageRoute.js'


dotenv.config();


const app=express();

 
connectDB();


const PORT=process.env.PORT ;

app.use(express.json());
app.use(cors());


app.get("/",(req,res)=>{
    res.send("api working properly")
})


app.use('/api/user',userRoute)

app.use('/api/image',imageRoute)

app.listen(PORT,()=>{
    console.log(`listening to port:${PORT}`)
})
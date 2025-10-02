import express from 'express';
import mongoose from 'mongoose'


const transactionSchema=new mongoose.Schema({
  userId:{
    type:String,
    required:true,
  },
  plan:{
    type:String,
    required:true,
  },
  amount:{
    type:Number,
    required:true,
  },
  credit:{
    type:Number,
    default:5
  },
  payment:{
    type:Boolean,
    default:false
  },
  date:{
    type:Number
  }
})

const Transaction=mongoose.models.Transaction || mongoose.model('Transaction',transactionSchema);

export default Transaction;
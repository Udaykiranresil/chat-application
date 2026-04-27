const express = require('express')
const app = express()
const dotenv = require('dotenv')
dotenv.config()
app.use(express.json())
const signup_model = require('./note-models/schema')
const connectDB = require('./db/db')
connectDB()
app.post('/signupinfo', async(req, res) =>{
    const {username, password} = req.body
    if(!username || !password){
        return res.send(400).json({
           message : 'All fileds required'
        })
    }
    try{
    const res = await signup_model.create({
        username, 
        password
    })
    res.save()
    res.status(201).json({
        message: "User registered successfully",
        user
    })
    }   
    catch(err){
        res.status(500).json({
            message: err
        })
        console.log('Something went wrong while creating user')
    }
})
module.exports = app
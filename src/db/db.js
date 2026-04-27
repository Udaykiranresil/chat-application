const mongoose = require('mongoose')
async function connectDB(){
    try{
       await mongoose.connect(process.env.MONGOOSE_URI)
        console.log('Data Base is connected.')
    }
    catch(err){
        console.log('Something went wrong')
        console.log(err)
    }
}
module.exports = connectDB
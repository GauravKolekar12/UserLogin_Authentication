const mongoose=require('mongoose')

const connection=(async()=>{
    try{
        await mongoose.connect('mongodb://localhost:27017/stud')
        console.log('Database is Connected')
        console.log(mongoose.connection.readyState)
    }catch(err){
        console.log("Database is not connected",err)
    }

})

module.exports=connection
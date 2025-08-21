const mongoose=require('mongoose')

const studentSchema=new mongoose.Schema({

    Profile: { type: String },
    studName: { type: String, required: true },
    studEmail: { type: String, required: true, unique: true },
    Password: { type: String, required: true },
    gender: { type: String }

})

module.exports=mongoose.model('student',studentSchema,'student')
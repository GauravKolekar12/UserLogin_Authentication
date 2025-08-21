const express=require('express')
const app=express()
const host='127.0.0.1'
const port=2000


// connection
const student=require('./models/studentschema')
const conn=require('./config/database')
conn()

// file upload
const multer=require('multer')
const path=require('path')

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, 'public', 'upload')); // absolute path
    },
    filename: (req, file, cb) => {
        cb(null, Date.now()+"_"+file.originalname)
    }
})

const upload=multer({storage:storage})

// hashed password
const bcrypt=require('bcrypt')

// middleware
app.use(express.urlencoded({extended:true}))
app.use(express.static(path.join(__dirname, 'public')))
app.use(express.json())
app.set('view engine','ejs')


app.get('/',(req,res)=>{
    res.render("register.ejs")
})

app.post('/register', upload.single('Profile'),async(req,res)=>{

    try{
        // res.send(req.body)
    const {studName,studEmail,Password,gender}=req.body

    const studprofile = req.file ?  req.file.filename : null

    if (!studprofile) {
            return res.status(400).send("<h1>❌ Profile picture is required!</h1>");
        }

    const hashedPass = await bcrypt.hash(Password, 10)

    const data=new student({ 
            
            studName,
            studEmail,
            Password: hashedPass,
            gender,
            studprofile
        })
    await data.save()

    res.send(`
            <script>
                alert('✅ Profile created successfully!');
                window.location.href = "/login";
            </script>
        `);
    console.log("User Register Successfully")
    }
    catch(err){
        res.status(500).send("Failed to register")
        console.log(err)
    }
    
})


app.get('/login',(req,res)=>{
    res.render('login.ejs')
})

app.post('/login', async (req, res) => {
    try {
        const { studEmail, Password } = req.body;

        // find user by email
        const result = await student.findOne({ studEmail });
        console.log(result);

        if (!result) {
            return res.send(`
                <script>
                    alert("❌ User not found");
                    window.location.href = "/login";
                </script>
            `);
        }

        // check password
        const validPassword = await bcrypt.compare(Password, result.Password);
        console.log(validPassword);

        if (validPassword) {
            res.redirect('/dashboard');
        } else {
            res.send(`
                <script>
                    alert("❌ Invalid Password");
                    window.location.href = "/login";
                </script>
            `);
        }
    } catch (err) {
        console.log(err);
        res.status(500).send("Something went wrong during login");
    }
});



app.get('/dashboard',async(req,res)=>{
    const students = await student.find();
    res.render('dashboard.ejs', { students });
    
})

app.get('/edit/:id',async(req,res)=>{
    const id=req.params.id
    const studentdata=await student.findById(id)
    res.render('edit.ejs', { studentdata });
})

app.post('/edit/:id',upload.single('Profile'),async(req,res)=>{
    const id=req.params.id
    const studprofile = req.file ?  req.file.filename : null
    const {studName,studEmail,gender}=req.body
    const data={
        studName,
        studEmail,
        gender,
        studprofile
    }
    await student.findByIdAndUpdate(id,data)
    res.redirect('/dashboard')
})

app.get('/delete/:id',async(req,res)=>{
    try{
        const id=req.params.id
    await student.findByIdAndDelete(id)
    res.send(`
            <script>
                confirm('✅ Profile deleted successfully!');
                window.location.href = "/dashboard";
            </script>`)
    }catch(err){
        console.log(err)
    }
})


app.listen(port,()=>{
    console.log(`the server is running on http://${host}:${port}`)
})
import express from 'express';
import mongoose from 'mongoose';
const app = express();  
 
// Use built-in express.json() to parse JSON bodies  
app.use(express.json());  

// Connect to MongoDB  
mongoose.connect('mongodb://mongo:27017/users').then(() => console.log('MongoDB connected'))  
  .catch(err => console.log("mongodb connection error:", err));
 
const UserSchema = new mongoose.Schema({
  name: String,
  email: String
});

let User = mongoose.model('User', UserSchema);

// Example route using req.body  
app.post('/user', async(req, res) => {  
  console.log(req.body); // { name: "John", age: 30 } (parsed JSON) 
  
  
  try {
    const { name, email } = req.body;
    let user = new User({ name, email });
    await user.save(); 
    return res.status(201).send( user); 
  } catch (error) {
    console.log(error);
      return res.status(500).send('Error creating user');
  }
   
});  
app.get('/user', async (req, res) => {  
  try {
    let users = await User.find()
    res.json(users);
  } catch (error) {
    console.log(error);
      return res.status(500).send('Error creating user');
  } 
  
});    
 
app.listen(3000, () => console.log('Server running on port 3000')); 
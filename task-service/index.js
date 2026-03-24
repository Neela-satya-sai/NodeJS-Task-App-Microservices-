import express from 'express';
import mongoose from 'mongoose';
import amqp from 'amqplib';
const app = express();  
 
// Use built-in express.json() to parse JSON bodies  
app.use(express.json());  

// Connect to MongoDB  
mongoose.connect('mongodb://mongo:27017/tasks').then(() => console.log('MongoDB connected'))  
  .catch(err => console.log("mongodb connection error:", err));

const TaskSchema = new mongoose.Schema({
  title: String,
  description: String,
  userId: String,
  createdAt: { type: Date, default: Date.now }
  // Add other fields as needed
});

let Task = mongoose.model('Task', TaskSchema);  

let  channel, connection;
async function connectRabbitMQWithRetry(retries = 10, delay = 5000) {
  try {
    connection = await amqp.connect('amqp://rabbitmq');
    channel = await connection.createChannel();
    await channel.assertQueue('task_created');
    console.log('Connected to RabbitMQ');
  } catch (error) {
    console.error('Error connecting to RabbitMQ:', error.message);
    if (retries > 0) {
      console.log(`Retrying in ${delay} ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return await connectRabbitMQWithRetry(retries - 1, delay);
    } else {
      console.error('Max retries reached. Unable to connect to RabbitMQ.');
    }   
    return;
  }
  
}







// Example route using req.body
app.post('/task', async(req, res) => {
  console.log(req.body); // { title: "Task 1", description: "This is a task" } (parsed JSON)
  try {
    const { title, description, userId } = req.body;
    let task = new Task({ title, description, userId });
    await task.save();
    let taskObj = {
      taskId: task._id,
      userId, 
      title,
    }

    if(!channel){
      console.error('No RabbitMQ channel available. Cannot send message.');
      return res.status(500).send('RabbitMQ connection not available :',  error);
    }

    channel.sendToQueue('task_created', Buffer.from(JSON.stringify(taskObj)));

    return res.status(201).send(task);
  } catch (error) {
    console.log(error);
      return res.status(500).send('Error creating task');
  }
});

app.get('/tasks', async (req, res) => {
  try {
    let tasks = await Task.find()
    res.status(200).send(tasks);
  } catch (error) {
    console.log(error);
      return res.status(500).send('Error getting tasks :', error);
  }
});

app.listen(3001, () =>{

  console.log('Task Service is running on port 3001');
  connectRabbitMQWithRetry();
}  ); 
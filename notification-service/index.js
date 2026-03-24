import amqp from 'amqplib'  

let connection, channel; // declare variables

async function start(){

   try {
       connection = await amqp.connect('amqp://rabbitmq');
       channel = await connection.createChannel();
       await channel.assertQueue('task_created');
       console.log('Notification Service connected is listening for task_created events...');
       channel.consume('task_created', (msg) => {
           const taskData = JSON.parse(msg.content.toString());
           console.log("NOTIFICATION TASK: ", taskData);
           channel.ack(msg);
       });
   } catch (error) {
       console.error('Error connecting to RabbitMQ-:', error.message);
   }

}

start();
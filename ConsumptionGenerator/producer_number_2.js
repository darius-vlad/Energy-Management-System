const amqp = require('amqplib');
const readline = require('readline');

const rabbitMqHost = 'amqp://darius:darius@localhost';
const queueName = 'device-data';
const simulationSpeed = 10000;
const simulatedInterval = 10;

let simulatedTimestamp = new Date();
let channel = null;
let connection = null;


function generateRealisticValue(date) {
    const hour = date.getHours();
    let baseValue = 10;

    if (hour >= 0 && hour < 6) baseValue = 2;
    else if (hour >= 6 && hour < 9) baseValue = 15;
    else if (hour >= 9 && hour < 18) baseValue = 10;
    else if (hour >= 18 && hour < 22) baseValue = 25;
    else baseValue = 8;

    const fluctuation = (Math.random() - 0.5) * 6;
    const finalValue = baseValue + fluctuation;

    return parseFloat(Math.max(0, finalValue).toFixed(2));
}


async function setupRabbitMQ() {
    try {
        connection = await amqp.connect(rabbitMqHost);
        channel = await connection.createChannel();
        await channel.assertQueue(queueName, { durable: true });
        console.log("---> Connected to RabbitMQ successfully");
    } catch (error) {
        console.error("CRITICAL: Could not connect to RabbitMQ", error);
        process.exit(1);
    }
}


function sendMessage(deviceId) {
    if (!channel) {
        console.error("Channel not ready yet.");
        return;
    }

    const message = {
        timestamp: simulatedTimestamp.toISOString(),
        device_id: deviceId,
        measurement_value: generateRealisticValue(simulatedTimestamp)
    };

    try {
        channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), { persistent: true });

        console.log(`[${new Date().toLocaleTimeString()}] Sent data | Sim Time: ${simulatedTimestamp.toISOString()}`);


        simulatedTimestamp.setMinutes(simulatedTimestamp.getMinutes() + simulatedInterval);
    } catch (err) {
        console.error("Error publishing message:", err);
    }
}


const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

(async () => {
    await setupRabbitMQ();

    rl.question('Please enter the Device ID to start the simulation: ', (inputDeviceId) => {
        if (!inputDeviceId.trim()) {
            console.error("Error: Device ID cannot be empty.");
            process.exit(1);
        }

        const deviceId = inputDeviceId.trim();
        console.log(`\n---> Starting simulation for Device: ${deviceId}`);
        console.log(`---> Sending data every ${simulationSpeed / 1000} seconds...`);


        sendMessage(deviceId);


        setInterval(() => sendMessage(deviceId), simulationSpeed);

        rl.close();
    });
})();


process.on('SIGINT', async () => {
    console.log("\nClosing connection...");
    if (connection) await connection.close();
    process.exit(0);
});
import Redis from "ioredis";

const subcriber = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

// subscribe to the channel "admin-notification" and listen for messages
subcriber.subscribe("admin-notification", (err, count) => {
    if (err) {
        console.error("Failed to subscribe: %s", err.message);
        return;
    }
    console.log(`Subscribed successfully! This client is currently subscribed to ${count} channels.`);
});

subcriber.on("message", (channel, message) => {
    console.log("Received message from channel ", channel, ":", JSON.parse(message));
    // here we can send the message to the admin using email, sms, push notification, etc
});
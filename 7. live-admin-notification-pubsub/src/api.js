import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const publisher = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

app.post("/notification", async (req, res) => {
    const payload = {
        title: req.body.title || "New notification",
        createdAt: new Date().toISOString(),

    }
    const reciver = await publisher.publish("admin-notification", JSON.stringify(payload)); // publish message to the channel "admin-notification"
    res.json({ published: true, reciver ,message : `notification sent to ${reciver} subscribers` });
});

app.listen(3000, () => {
    console.log(`server is running in port 3000`);
});
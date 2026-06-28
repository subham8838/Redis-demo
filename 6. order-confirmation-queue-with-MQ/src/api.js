import express from "express";
import  {emailQueue} from "./queue.js";
import Redis from "ioredis";

const app = express();
app.use(express.json());
const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

app.post("/welocome-email", async (req, res) => {
    const job = await emailQueue.add("send-welcome-email", {
        "to": req.body.to,
        "subject": req.body.subject || "Welcome to our service",
        "body": req.body.body || "Thank you for signing up for our service!",
    },
    {
        attempts: 3, // number of attempts to retry the job if it fails
        // try to retry the job after 5 seconds if it fails
        backoff: {
            type: "exponential", // exponential backoff strategy
            delay: 5000, // initial delay of 5 seconds
        },
    }
);
    res.json({ queued: true, jobId: job.id });
});

app.listen(3000, () => {
  console.log(`server is running in port 3000`);
});


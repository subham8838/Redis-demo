import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

const QUEUE_KEY = "queue:emails";

// how to add job to the queue using redis list => we can use lpush or rpush to add job to the queue
app.post("/email", async (req, res) => {
  const job = {
    to: req.body.to,
    subject: req.body.subject || "No subject",
    body: req.body.body || "No body",
    createdAt: new Date().toISOString(),
  };
  //  we can also use rpush to push job to the queue but lpush is better because it will push the job to the left side of the list and rpush will push the job to the right side of the list 
  await redis.lpush(QUEUE_KEY, JSON.stringify(job)); // push job to the queue
    res.json({ queued: true ,job});
});

app.get("/email/process-one", async (req, res) => {
    // how to process one job from the queue using redis list => we can use rpop to get the last job from the queue and process it
    const rawJob = await redis.rpop(QUEUE_KEY); // get the last job from the queue
    if (!rawJob) {
        return res.status(404).json({ message: "no job in the queue" });
    }
    const job = JSON.parse(rawJob); // convert string to object
    // process the job => in real world we can send email using nodemailer or any other email service
    console.log(`sending email to ${job.to} with subject ${job.subject} and body ${job.body}`);
    res.json({ processed: true, job });
});

app.listen(3000, () => {
    console.log(`server is running in port 3000`);
});

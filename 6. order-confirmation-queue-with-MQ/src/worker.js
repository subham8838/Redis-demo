import {worker} from "bullmq";
import {connection} from "./queue.js";

const emailWorker = new Worker("emails", async (job) => {
    console.log(`sending email to ${job.data.to} with subject ${job.data.subject} and body ${job.data.body}`,job.data , job.id , job.name);
    await new Promise((resolve) => setTimeout(resolve, 1500)); // simulate email sending delay
    console.log("email sent successfully",job.data , job.id , job.name);
}, { connection });

worker.on("completed", (job) => {
    console.log(`job ${job.id} has completed!`);
});

worker.on("failed", (job, err) => {
    console.log(`job ${job.id} has failed with ${err.message}`);
});
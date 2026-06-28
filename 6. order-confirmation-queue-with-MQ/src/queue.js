import {Queue} from "bullmq";

// redis connection options
const connection = {
    host: process.env.REDIS_HOST || "localhost",
    port: process.env.REDIS_PORT || 6379,
};

// we can make many queues for different purposes like order confirmation, email sending, etc

// Like  export const orderQueue = new Queue("order-queue", { connection }); // create a queue for order confirmation

export const emailQueue = new Queue("emails", { connection }); // create a queue for email sending


// module.exports = {
//     emailQueue,
//     connection
// };
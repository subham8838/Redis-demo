// remember always start docker to run redis server before running this code
import express from 'express';
import Redis from 'ioredis';

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// basic way to store user profile in redis using json string
// this will slow down the performance of redis because we need to convert object to string and string to object using JSON.stringify and JSON.parse
app.post("/user/:id/json",async(req,res) =>{
    const {id} = req.params.id ;
    const user = req.body ;
    await redis.set(`user:${id}:json`,JSON.stringify(user)); // (key , value) => value is string so we need to convert object to string using JSON.stringify
    res.json({savedAs : true});
});

app.get("/user/:id/json",async(req,res) =>{
    const {id} = req.params.id ;
    const rawData = await redis.get(`user:${id}:json`); // get value from redis
    if(!rawData){
        return res.status(404).json({message : 'user not found'});
    }
    const user = JSON.parse(rawData); // convert string to object using JSON.parse to run slowdown the performance of redis because we need to convert string to object using JSON.parse
    res.json({user});
});

// better way to store user profile in redis using hash (object) => hash is a data structure in redis which is used to store object like data
// this will improve the performance of redis because we don't need to convert object to string and string to object using JSON.stringify and JSON.parse
app.post("/user/:id/hash",async(req,res) =>{
    const {id} = req.params.id ;
    const user = req.body ;
    await redis.hset(`user:${id}:hash`,user);
    res.json({savedAs : "hash"});
});

app.get("/user/:id/hash",async(req,res) =>{
    const {id} = req.params.id ;
    const user = await redis.hgetall(`user:${id}:hash`); // get all fields and values of hash
    res.json({user});
}); 

app.listen(3000,() =>{
    console.log(`server is running in port 3000`);
});
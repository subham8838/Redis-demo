import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

// API endpoint to increment the counter
app.post("/post/:id/view", async (req, res) => {
    const postId = req.params.id;
    const counterKey = `post:${postId}:views`;
    await redis.incr(counterKey); // increment the counter for the post
    res.json({ message: `View count for post ${postId} incremented.` });
});

// add points to the user score
app.post("/leaderboard/score",async (req, res) => {
    const { userId, points } = req.body;
    if (!userId || !points) {
        return res.status(400).json({ error: "userId and points are required" });
    }
    const leaderboardKey = "leaderboard";
    await redis.zincrby(leaderboardKey, points, userId); // add points to the user score in the leaderboard
    res.json({ message: `Added ${points} points to user ${userId}` });
});

// to get a top 10 leaderboard
app.get("/leaderboard", async (req, res) => {
    const leaderboardKey = "leaderboard";
    const topUsers = await redis.zrevrange(leaderboardKey, 0, 9, "WITHSCORES");
    const leaderboard = [];
    for (let i = 0; i < topUsers.length; i += 2) {
        leaderboard.push({ userId: topUsers[i], score: parseInt(topUsers[i + 1]) });
    }
    res.json({ leaderboard });
});
// output
// {
//     "leaderboard": [
//         {
//             "userId": "mukesh",
//             "score": 54
//         }
//     ]
// }

// get a rank of a user in the leaderboard
app.get("/leaderboard/:userId/rank", async (req, res) => {
    const { userId } = req.params;
    const leaderboardKey = "leaderboard";
    const rank = await redis.zrevrank(leaderboardKey, userId);
    if (rank === null) {
        return res.status(404).json({ error: "User not found in leaderboard" });
    }  
    res.json({ userId, rank: rank + 1 }); // rank is 0-based, so we add 1
});
// output the view count of a post
//  {
//     "userId": "mukesh",
//     "rank": 1
// }
app.listen(3000, () => {
    console.log(`server is running in port 3000`);
});
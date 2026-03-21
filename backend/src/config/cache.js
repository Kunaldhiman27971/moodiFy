const Redis=require("ioredis")

const redis=new Redis({
    host:process.env.REDIS_HOST,
    port:process.env.REDIS_PORT,
    password:process.env.REDIS_PASSWORD
})


redis.on("connect",()=>{
    console.log("Connected to Redis successfully")
})

redis.on("error",(err)=>{
    console.error("Error connecting to Redis:",err)
})

module.exports=redis;

// This file is for setting up the Redis client and handling the connection to the Redis server. It uses the ioredis library to create a Redis client instance with the specified configuration. The client is then exported for use in other parts of the application, such as caching user sessions or storing blacklisted tokens.
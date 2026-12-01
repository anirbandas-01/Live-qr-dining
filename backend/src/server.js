import { app } from "./app.js";
import { env } from "./config/env.js";
import { pool } from "./db/pool.js";


async function start() {
    try {
        await pool.query('SELECT 1');
        console.log('Database connected');
    } catch (err) {
        console.error('Database connected failed:', err.message);
        process.exit(1);
    }

    const server = app.listen(env.PORT, () => {
        console.log(`API running on http://localhost:${env.PORT}`);
    });
    
    function shutdown() {
        console.log('shutting down...');
        server.close(async () => {
          await pool.end();
          process.exit(0);
    });
}


    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

}

start();
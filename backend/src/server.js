const env = require("./config/env");
const { connectDb } = require("./config/db");

async function startServer() {
  await connectDb();
  const createApp = require("./app");
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Backend running on http://localhost:${env.port}`);
  });
}

startServer().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});

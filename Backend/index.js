import express from "express";
import bootstarp from "./src/app.controller.js";
import chalk from "chalk";

// Local development entry point. On Vercel the app is normally served through
// api/index.js, but Vercel also detects this file as an Express entry, so it
// must not crash the function when the database is not reachable yet.
const app = express();

try {
  await bootstarp(app, express);
} catch (error) {
  console.error("Bootstrap failed", error.message);
  app.use((req, res) =>
    res.status(500).json({
      success: false,
      message: "Server could not start",
      error: error.message,
    })
  );
}

if (!process.env.VERCEL) {
  const port = process.env.PORT || 8000;
  app.listen(port, () =>
    console.log(chalk.blue.bgRed.bold(`Example app listening on port ${port}!`))
  );
}

export default app;

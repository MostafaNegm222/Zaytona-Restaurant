import express from "express";
import bootstarp from "./src/app.controller.js";
import chalk from "chalk";

// Local development entry point. On Vercel the app is served through
// api/index.js, so nothing is listened on a port there.
const app = express();
await bootstarp(app, express);

if (!process.env.VERCEL) {
  const port = process.env.PORT || 8000;
  app.listen(port, () =>
    console.log(chalk.blue.bgRed.bold(`Example app listening on port ${port}!`))
  );
}

export default app;

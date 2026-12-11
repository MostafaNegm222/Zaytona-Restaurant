import express from "express";
import bootstarp from "../src/app.controller.js";

// Vercel serverless entry point.
// One Express app is built once per warm lambda and reused; there is no listen()
// here because Vercel calls the exported handler for every request.
const app = express();

let ready = null;

const init = () => {
  if (!ready) {
    ready = bootstarp(app, express).catch((error) => {
      // Drop the failed bootstrap so the next invocation retries the DB
      // connection instead of failing forever on a cold-start error.
      ready = null;
      throw error;
    });
  }
  return ready;
};

export default async function handler(req, res) {
  // A rewrite to the function root can arrive with an empty url, which
  // Express cannot parse. Treat it as "/".
  if (!req.url) req.url = "/";
  try {
    await init();
  } catch (error) {
    console.error("Bootstrap failed", error);
    return res.status(500).json({
      success: false,
      message: "Server could not start",
      error: error.message,
    });
  }
  return app(req, res);
}

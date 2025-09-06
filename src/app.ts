import express from "express";
import { googleAuthUrl } from "./controllers/googleAuth";
import { googleAuthCallback } from "./controllers/googleCallback";
import { gmailWebhook } from "./controllers/googleWebhook";

const app = express();
app.use(express.json());

app.get("/auth/google", googleAuthUrl);
app.get("/auth/callback", googleAuthCallback);

// webhook

app.post("/webhook", gmailWebhook);

export default app;

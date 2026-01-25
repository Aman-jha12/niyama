import express from "express";
import router from "./routes";

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).send("OK");
});

// mount routes
app.use("/api", router);

export default app;

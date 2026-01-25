import express from "express";
import router from "./routes";

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => { //_means although we have defined req we are not using it so bina uske bhi code chalega but to avoid linting error we define it like "req is defined but never used"
  res.status(200).send("OK");
});

// mount routes
app.use("/api", router);

export default app;

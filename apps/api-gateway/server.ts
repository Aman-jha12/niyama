import * as express from 'express';
import router from './src/routes/index';
const app = express();


app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

app.routes("/api",router);

export default app;
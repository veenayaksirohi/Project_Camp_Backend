import app from './src/app.js';
import dotenv from 'dotenv';

dotenv.config(); // Loads .env variables

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server is running on port http://localhost:${port}`);
});

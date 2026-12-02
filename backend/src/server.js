import "dotenv/config";
import { connectDatabase } from "./config/database.js";
import app from "./app.js";

if (!process.env.JWT_SECRET) {
  console.error("HATA: JWT_SECRET ortam değişkeni tanımlı değil!");
  process.exit(1);
}

const PORT = process.env.PORT || 3000;

connectDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`API: http://localhost:${PORT}`);
  });
});
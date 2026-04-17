import "dotenv/config"; 
import app       from "./app.js";
import connectDB from "./config/db.js";


const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀  Server running in [${process.env.NODE_ENV}] mode on port ${PORT}`);
  });
});

process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down gracefully...");
  process.exit(0);
});
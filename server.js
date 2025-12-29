const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { MongoClient } = require("mongodb");

dotenv.config();

const app = express();
const PORT = 5000;
const mongoURL = process.env.MONGO_URL;

if (!mongoURL) {
  console.log("❌ MONGO_URL is missing in .env file");
  process.exit(1);
}

app.use(cors());
app.use(express.json({ limit: "15mb" }));

MongoClient.connect(mongoURL)
  .then((client) => {
    console.log("✅ Database connected successfully");

    const db = client.db("kiddomind");
    const questionsCollection = db.collection("questions");

    app.get("/", (req, res) => {
      res.send("KiddoMind backend is running");
    });

    app.post("/api/questions/ask", async (req, res) => {
      try {
        const { question } = req.body;

        if (!question || question.trim() === "") {
          return res.status(400).json({
            message: "Question cannot be empty",
          });
        }

        await questionsCollection.insertOne({
          question: question.trim(),
          createdAt: new Date(),
        });

        res.status(201).json({
          message: "Question submitted successfully",
        });
      } catch (error) {
        console.error("❌ Error saving question:", error);
        res.status(500).json({
          message: "Server error while saving question",
        });
      }
    });

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.log("❌ Database connection failed:", err.message);
  });

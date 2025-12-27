import express from "express";
import cors from "cors";
import multer from "multer";
import dotenv from "dotenv";
import Replicate from "replicate";
import fs from "fs";

dotenv.config();

const app = express();
const upload = multer({ dest: "uploads/" });

app.use(cors({ origin: "*" }));
app.use(express.json());

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN
});

app.get("/", (req, res) => {
  res.send("SmartPhoto Turbo API is running 🚀");
});

app.post("/generate", upload.single("image"), async (req, res) => {
  try {
    const style = req.body.style || "clean studio";
    const prompt = `
      professional ${style} product photography,
      studio lighting,
      realistic shadow,
      high detail,
      e-commerce product photo
    `;

    const imageBuffer = fs.readFileSync(req.file.path);

    const output = await replicate.run(
      "stability-ai/sdxl",
      {
        input: {
          prompt,
          image: imageBuffer
        }
      }
    );

    fs.unlinkSync(req.file.path);

    res.json({
      image: output[0]
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "AI generation failed" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});


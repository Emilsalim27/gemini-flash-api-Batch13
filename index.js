import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';
import { GoogleGenerativeAI } from '@google/generative-ai';

const app = express();
const upload = multer({ dest: 'uploads/' }); // simpan sementara
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(express.json());

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`🚀 Server ready on http://localhost:${PORT}`)
);

// helper untuk ambil teks dari response
function extractText(resp) {
  try {
    return resp.response?.text() ?? JSON.stringify(resp, null, 2);
  } catch (err) {
    console.error('Error extracting text:', err);
    return JSON.stringify(resp, null, 2);
  }
}

// ✅ 1. Generate dari text
app.post('/generate-text', async (req, res) => {
  try {
    const { prompt } = req.body;
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
    const result = await model.generateContent(prompt);
    res.json({ result: extractText(result) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ 2. Generate dari image
app.post('/generate-image', upload.single('file'), async (req, res) => {
  try {
    const { prompt } = req.body;
    const filePath = req.file.path;
    const fileData = await fs.readFile(filePath);
    const base64 = fileData.toString('base64');

    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType: req.file.mimetype,
          data: base64,
        },
      },
    ]);

    await fs.unlink(filePath); // hapus file setelah dipakai
    res.json({ result: extractText(result) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ 3. Generate dari document
app.post('/generate-doc', upload.single('file'), async (req, res) => {
  try {
    const { prompt } = req.body;
    const filePath = req.file.path;
    const fileData = await fs.readFile(filePath);
    const base64 = fileData.toString('base64');

    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType: req.file.mimetype,
          data: base64,
        },
      },
    ]);

    await fs.unlink(filePath);
    res.json({ result: extractText(result) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ 4. Generate dari audio
app.post('/generate-audio', upload.single('file'), async (req, res) => {
  try {
    const { prompt } = req.body;
    const filePath = req.file.path;
    const fileData = await fs.readFile(filePath);
    const base64 = fileData.toString('base64');

    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType: req.file.mimetype, // contoh: audio/mp3
          data: base64,
        },
      },
    ]);

    await fs.unlink(filePath);
    res.json({ result: extractText(result) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


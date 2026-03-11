const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const swaggerJsDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Initialize express app
const app = express();
const PORT = process.env.PORT || 5000;

// Ensure upload directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Middleware
app.use(express.json());

// Secure CORS
const corsOptions = {
  origin: process.env.FRONTEND_URL || '*',
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate Limiting: 100 requests per 15 minutes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

// Swagger Documentation setup
const swaggerOptions = {
  swaggerDefinition: {
    openapi: '3.0.0',
    info: {
      title: 'Sales Insight Automator API',
      version: '1.0.0',
      description: 'API for processing sales data and generating AI insights for the Rabbit AI team.',
      contact: {
        name: 'Rabbit AI Cloud Engineering'
      }
    },
    servers: [{ url: `http://localhost:${PORT}` }]
  },
  apis: ['./index.js'] // Path to API docs
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Multer config for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.csv' && ext !== '.xlsx') {
      return cb(new Error('Only .csv and .xlsx files are allowed!'), false);
    }
    cb(null, true);
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Import services
const { processFile } = require('./services/fileService');
const { generateSummary } = require('./services/aiService');
const { sendEmail } = require('./services/mailService');

/**
 * @swagger
 * /api/analyze:
 *   post:
 *     summary: Upload a sales file and send AI insight brief to email
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: The CSV or Excel file to analyze
 *               email:
 *                 type: string
 *                 description: The recipient's email address
 *     responses:
 *       200:
 *         description: Successfully processed and email sent
 *       400:
 *         description: Bad request or file validation error
 *       500:
 *         description: Internal server error during AI processing or mail delivery
 */
app.post('/api/analyze', upload.single('file'), async (req, res) => {
  try {
    const { email } = req.body;
    const file = req.file;

    if (!file || !email) {
      if (file) fs.unlinkSync(file.path);
      return res.status(400).json({ error: 'File and email are required parameters.' });
    }

    // 1. Process File
    const rawData = await processFile(file.path, file.mimetype);

    // 2. AI Summary Generation
    const summary = await generateSummary(rawData);

    // 3. Send Email
    await sendEmail(email, summary);

    // Cleanup: Delete uploaded file
    fs.unlinkSync(file.path);

    res.status(200).json({
      message: 'Analysis complete! The executive brief has been sent to your inbox.',
      summary: summary
    });
  } catch (err) {
    console.error('API Error:', err);
    if (req.file) {
      try { fs.unlinkSync(req.file.path); } catch (uerr) { console.error('Cleanup error:', uerr); }
    }
    res.status(500).json({ error: err.message || 'Error processing request' });
  }
});

// Root Route
app.get('/', (req, res) => {
  res.send('Rabbit AI Sales Insights Automator Backend is Running. View /api-docs for Swagger UI.');
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Swagger documentation available at http://localhost:${PORT}/api-docs`);
});

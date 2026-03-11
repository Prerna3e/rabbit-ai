const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateSummary = async (data) => {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `
      You are a Senior Strategic Sales Analyst at Rabbit AI.
      Analyze the provided sales data (JSON format) and draft a concise, high-impact Executive Summary.
      
      Your summary must include:
      1. **Regional Overview**: Identify which regions are leading in revenue and units sold.
      2. **Product Performance**: Highlight the top-performing product categories.
      3. **Operational Insights**: Mention the ratio of Shipped/Delivered vs Cancelled orders.
      4. **Strategic Recommendation**: Provide one brief actionable insight for the next quarter.

      Keep the tone professional, authoritative, and data-driven. Use Markdown formatting for clarity.

      Sales Data (Snapshot):
      ${JSON.stringify(data.slice(0, 50), null, 2)}
    `;

        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (err) {
        console.error("AI Generation Error Details:", err.message);
        throw new Error(`AI Engine Error: ${err.message || "Failed to generate AI summary."}`);
    }
}

module.exports = { generateSummary };

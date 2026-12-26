require("dotenv").config();

const express = require("express");
const app = express();

const port = 3000;

app.use(express.json({ limit: "1mb" }));

// Serve the frontend files
app.use(express.static(__dirname));

// Handle summarization requests
app.post("/api/summarize", async (req, res) => {
    const { text, length, style } = req.body;

    if (!text) {
        return res.status(400).json({ error: "Please enter some text." });
    }

    const apiKey = process.env.GROQ_API_KEY;
    console.log("API key loaded:", !!apiKey);
    console.log("API key length:", apiKey ? apiKey.length : 0);
    if (!apiKey) {
        return res.status(500).json({ error: "Server is missing GROQ_API_KEY." });
    }

    const requestBody = {
        model: "openai/gpt-oss-120b",
        messages: [
            {
                role: "system",
                content: `Summarize the text. Length: ${length}. Style: ${style}.`
            },
            {
                role: "user",
                content: text
            }
        ],
        temperature: 0.5
    };

    try {
        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apiKey}`
                },
                body: JSON.stringify(requestBody)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error: result.error?.message || "Groq API request failed."
            });
        }

        const summary = result.choices[0].message.content;

        res.json({ summary: summary.trim() });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
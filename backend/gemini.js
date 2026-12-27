const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function understandMessage(message) {
    const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: `
        Understand this customer delivery message.

        Identify the intent and extract relevant details.

        Possible intents:
        - reschedule
        - address_update
        - prepaid
        - refusal
        - opt_out
        - confirmation
        - query
        - unclear

        Return ONLY JSON in this format:
        {
            "intent": "reschedule",
            "date": "tomorrow",
            "slot": "evening",
            "language": "Hinglish"
        }

        Customer message: ${message}
        `
    });

    return JSON.parse(response.text);
}

module.exports = { understandMessage };
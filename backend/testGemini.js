require("dotenv").config();

const { understandMessage } = require("./gemini");

async function test() {
    const result = await understandMessage(
        "Kal evening mein delivery kar dena"
    );

    console.log("Gemini Result:", result);
}

test().catch(console.error);
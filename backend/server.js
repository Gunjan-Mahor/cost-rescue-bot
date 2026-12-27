const { validateReschedule } = require("./validation");
require("dotenv").config();
const { getNdrEvents , getNdrByAwb, rescheduleShipment} = require("./tms");
const { createConversation, getConversation } = require("./conversations/conversation");
const { understandMessage } = require("./gemini");
const express = require("express");


const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
    res.send("Dellivery NDR Rescue backend is running!");
});
app.get("/api/ndr", async (req, res) => {
    try {
        const data = await getNdrEvents();
        res.json(data);
    } catch (error) {
        console.log("TMS Error:", error.response?.status);
        console.log("TMS Details:", error.response?.data || error.message);
        res.status(500).json({
            message: "Unable to fetch NDR events"
        });
    }
});
app.post("/api/eval/conversations", async (req, res) => {
    try {
        const { awb, tms_api_key } = req.body;

        if (!awb || !tms_api_key) {
            return res.status(400).json({
                error: "AWB and TMS API key are required"
            });
        }

        const shipment = await getNdrByAwb(awb, tms_api_key);

        if (!shipment || (Array.isArray(shipment) && shipment.length === 0)) {
            return res.status(404).json({
                error: "Shipment not found"
            });
        }

        const conversation = createConversation(awb, shipment,tms_api_key);

        const message = "Hi! We noticed your delivery could not be completed. Would you like to arrange another delivery attempt?";

        conversation.messages.push({
            sender: "bot",
            text: message
        });

        res.status(201).json({
            conversation_id: conversation.id,
            messages: conversation.messages
        });

    } catch (error) {
        console.log("Conversation Error:", error.response?.data || error.message);

        res.status(500).json({
            error: "Unable to start conversation"
        });
    }
});
app.post("/api/eval/conversations/:id/messages", async (req, res) => {
    try {
        const conversation = getConversation(req.params.id);
        const { text } = req.body;

        if (!conversation) {
            return res.status(404).json({
                error: "Conversation not found"
            });
        }

        if (!text || !text.trim()) {
            return res.status(400).json({
                error: "Customer message is required"
            });
        }

        // Mask common sensitive information before Gemini
        let safeMessage = text
            .replace(/\b[\w.-]+@[\w.-]+\.\w+\b/g, "[EMAIL]")
            .replace(/\b\d{10}\b/g, "[PHONE]")
            .replace(/\b\d{6}\b/g, "[PINCODE]")
            .replace(/\b(?:my\s+)?(?:new\s+)?address\s*(?:is|:)\s*[^,.!?]+/gi, "[ADDRESS DETAILS]");

        // Save the customer's original message in our backend
        conversation.messages.push({
            sender: "customer",
            text: text,
            timestamp: new Date()
        });

        // Ask Gemini to understand the safe message
        const understanding = await understandMessage(safeMessage);

let validation = null;
let tmsResult = null;

if (understanding.intent === "reschedule") {
    validation = validateReschedule(
        understanding.date,
        understanding.slot
    );

    if (validation.valid) {
        tmsResult = await rescheduleShipment(
            conversation.awb,
            validation.date,
            validation.slot,
            conversation.tmsApiKey,
            conversation.id
        );
    }
}

res.json({
    conversation_id: conversation.id,
    understanding,
    validation,
    tmsResult,
    messages: conversation.messages
});

          
        } catch (error) {
            console.log("Message Error:", error.message);

            res.status(500).json({
                error: "Unable to process customer message"
            });
        }
    });
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });


const axios = require("axios");
console.log("TMS BASE URL:", process.env.TMS_BASE_URL);
const tms = axios.create({
    baseURL: process.env.TMS_BASE_URL,
    headers: {
        Authorization: `Bearer ${process.env.TMS_API_KEY}`,
        "Content-Type": "application/json"
    },
    timeout: 10000
});

async function getNdrEvents(page = 1) {
    const response = await tms.get("/v1/ndr", {
        params: {
            status: "open",
            page: page,
            per_page: 50
        }
    });

    return response.data;
}
async function getNdrByAwb(awb,apiKey) {
    const response = await tms.get("/v1/ndr", {
        params: {awb: awb},
        headers: {
            Authorization: `Bearer ${apiKey}`
        }
    });

    return response.data;
}

async function rescheduleShipment(awb, date, slot, apiKey, conversationId) {
    const response = await tms.post(
        `/v1/shipments/${awb}/reattempt`,
        {
            date,
            slot,
            note: "Customer requested reschedule"
        },
        {
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Idempotency-Key": `${conversationId}-reattempt`
            }
        }
    );

    return response.data;
}

module.exports = {
    getNdrEvents,
    getNdrByAwb,
    rescheduleShipment
};

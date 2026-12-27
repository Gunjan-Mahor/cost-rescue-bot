const { randomUUID } = require("crypto"); // for handling convo done at same milisec convo id =  tostring(date)
const conversations = new Map();

function createConversation(awb, shipment,tmsApiKey) {
    const id = randomUUID();

    const conversation = {
        id,
        awb,
        shipment,
        tmsApiKey,
        messages: [],
        status: "active",
        createdAt: new Date()
    };

    conversations.set(id, conversation);

    return conversation;
}

function getConversation(id) {
    return conversations.get(id);
}

module.exports = {
    createConversation,
    getConversation
};
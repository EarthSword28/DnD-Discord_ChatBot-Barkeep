module.exports = {
    name: "Check if message exists.",

    description: "Checks if a message exists and returns the message if it does.",

    category: "Barkeep AI",

    inputs: [
        {
            "id": "action",
            "name": "Action",
            "description": "Acceptable Types: Action\n\nDescription: Executes this block.",
            "types": ["action"]
        },
        {
            "id": "channel",
            "name": "Channel",
            "description": "Acceptable Types: Object, Unspecified\n\nDescription: The channel to find the message. If possible, use this input to avoid finding the message on an unintended channel. (OPTIONAL)",
            "types": ["object", "unspecified"]
        },
        {
            "id": "search_value",
            "name": "Search Value",
            "description": "Acceptable Types: Unspecified, Text, Object\n\nDescription: The value according to your choice in the \"Find Message By\" option.",
            "types": ["unspecified", "text", "object"],
            "required": true
        }
    ],

    options: [
        {
            "id": "find_message_by",
            "name": "Find Message By",
            "description": "Description: The search type for the message.",
            "type": "SELECT",
            "options": {
                "id": "Message ID (Requires Channel to find uncached messages)",
                "url": "Message URL",
            }
        }
    ],

    outputs: [
        {
            "id": "action",
            "name": "Action",
            "description": "Type: Action\n\nDescription: Executes the following block if the message exists.",
            "types": ["action"]
        },
        {
            "id": "action2",
            "name": "Action (If False)",
            "description": "Type: Action\n\nDescription: Executes the following blocks if the message does not exists.",
            "types": ["action"]
        },
        {
            "id": "message",
            "name": "Message",
            "description": "Type: Object\n\nDescription: The message found if possible.",
            "types": ["object"]
        }
    ],

    async code(cache) {
        const channel = this.GetInputValue("channel", cache);
        const search_value = this.GetInputValue("search_value", cache);
        const find_message_by = this.GetOptionValue("find_message_by", cache);

        let result;

        if (find_message_by === "url") {
            const regex = /https:\/\/discord\.com\/channels\/(\d+)\/(\d+)\/(\d+)/;
            const match = search_value.match(regex);

            if (match) {
                const [, guildId, channelId, messageId] = match;

                try {
                    // Channel thingy
                    const fetchedChannel = await this.client.channels.fetch(channelId);

                    // Message thingy
                    result = await fetchedChannel.messages.fetch(messageId);
                } catch (error) {
                    result = null;
                    // console.error("Error fetching message by URL:", error);
                }
            } else {
                result = null;
                // console.error("Invalid URL");
            }
        } else if (find_message_by === "id" && channel) {
            try {
                result = await channel.messages.fetch(search_value);
            } catch (e) {
                result = null;
                // console.error("Error fetching message by ID:", e);
            }
        }

        this.StoreOutputValue(result, "message", cache);
        this.RunNextBlock(result ? "action" : "action2", cache);
    }
}

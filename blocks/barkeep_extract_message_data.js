module.exports = {
    name: "Extract Message Data",

    description: "Extracts and normalizes Discord message information for the AI conversation system.",

    category: "Barkeep AI",

    inputs: [
        {
            "id": "action",
            "name": "Action",
            "description": "Executes this block.",
            "types": ["action"]
        },
        {
            "id": "message",
            "name": "Discord Message",
            "description": "The Discord message object to process.",
            "types": ["object", "unspecified"]
        }
    ],

    options: [],

    outputs: [
        {
            "id": "action",
            "name": "Action",
            "description": "Runs when message data was extracted successfully.",
            "types": ["action"]
        },
        {
            "id": "erroraction",
            "name": "Action (Error)",
            "description": "Runs when an error occurs.",
            "types": ["action"]
        },
        {
            "id": "message_data",
            "name": "Message Data",
            "description": "Normalized message data object.",
            "types": ["object", "unspecified"]
        },
        {
            "id": "errormsg",
            "name": "Error Message",
            "description": "The error message if extraction fails.",
            "types": ["text", "unspecified"]
        }
    ],

    async code(cache) {
        try {
            const message = this.GetInputValue("message", cache);

            if (!message) {
                throw new Error("Discord message is missing");
            }

            const author = message.author || {};
            const channel = message.channel || {};
            const guild = message.guild || {};

            const server_id = guild.id || message.guildId || null;
            const channel_id = channel.id || message.channelId || null;

            if (!channel_id) {
                throw new Error("Discord channel ID could not be determined");
            }

            const thread_id =
                typeof channel.isThread === "function" && channel.isThread()
                    ? channel.id
                    : (
                        channel.isThread === true
                            ? channel.id
                            : null
                    );

            const content = typeof message.content === "string"
                ? message.content
                : "";

            const message_data = {
                server_id: server_id,

                channel_id: channel_id,

                thread_id: thread_id,

                message: {
                    message_id: message.id ? String(message.id) : null,
                    discord_message_id: message.id ? String(message.id) : null,

                    discord_user_id: author.id
                        ? String(author.id)
                        : null,

                    username:
                        author.username ||
                        author.globalName ||
                        author.displayName ||
                        "Unknown User",

                    role: "user",

                    content: content,

                    timestamp: message.createdTimestamp
                        ? new Date(message.createdTimestamp).toISOString()
                        : new Date().toISOString()
                },

                discord: {
                    server_id: server_id,
                    channel_id: channel_id,
                    thread_id: thread_id
                },

                metadata: {
                    channel_name: channel.name || null,

                    message_type: message.type !== undefined
                        ? message.type
                        : null,

                    is_bot: author.bot === true,

                    attachments: message.attachments
                        ? Array.from(message.attachments.values()).map(attachment => ({
                            id: attachment.id
                                ? String(attachment.id)
                                : null,

                            name: attachment.name || null,

                            url: attachment.url || null,

                            content_type: attachment.contentType || null,

                            size: attachment.size || null
                        }))
                        : []
                }
            };

            this.StoreOutputValue(
                message_data,
                "message_data",
                cache
            );

            this.RunNextBlock("action", cache);

        } catch (error) {
            console.log(error);

            this.StoreOutputValue(
                error && error.message
                    ? error.message
                    : String(error),
                "errormsg",
                cache
            );

            this.RunNextBlock("erroraction", cache);
        }
    }
};

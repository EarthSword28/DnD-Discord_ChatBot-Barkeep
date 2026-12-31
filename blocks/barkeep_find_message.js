module.exports = {
    name: "Find Message",

    description: "Finds the most recent message in a list whose content starts with the specified text.",

    category: "Barkeep AI",

    inputs: [
        {
            id: "action",
            name: "Action",
            types: ["action"]
        },
        {
            id: "messages",
            name: "Messages",
            description: "List of Discord messages to search.",
            types: ["list", "unspecified"],
            required: true
        },
        {
            id: "prefix",
            name: "Starts With",
            description: "The text the message content must start with.",
            types: ["text"]
        }
    ],

    options: [
        {
            id: "pprefix",
            name: "Starts With",
            description: "The text the message content must start with.",
            type: "TEXT"
        }
    ],

    outputs: [
        {
            id: "match",
            name: "Match Found",
            types: ["action"]
        },
        {
            id: "noMatch",
            name: "No Match",
            types: ["action"]
        },
        {
            id: "message",
            name: "Message",
            types: ["object", "undefined"]
        },
        {
            id: "error",
            name: "Error",
            types: ["action"]
        },
        {
            id: "errorMessage",
            name: "Error Message",
            types: ["text"]
        }
    ],

    code(cache, DBB) {
        try {
            const messages = this.GetInputValue("messages", cache);

            const prefix = this.GetInputValue("prefix", cache) || this.GetOptionValue("pprefix", cache);

            // Validate the inputs.
            if (!Array.isArray(messages)) {
                throw new Error("The Messages input must be a list.");
            }

            if (typeof prefix !== "string") {
                throw new Error(
                    "The Starts With input must contain text"
                );
            }

            let newestMessage = undefined;

            // Find the newest message that starts with the prefix.
            for (const message of messages) {
                if (!message || typeof message.content !== "string") {
                    continue;
                }

                if (!message.content.startsWith(prefix)) {
                    continue;
                }

                if (!newestMessage || message.createdTimestamp > newestMessage.createdTimestamp) {
                    newestMessage = message;
                }
            }

            // Clear the error output when execution succeeds.
            DBB.Blocks.Core.StoreOutputValue("", "errorMessage", cache);

            if (newestMessage) {
                DBB.Blocks.Core.StoreOutputValue(newestMessage, "message", cache);

                return DBB.Blocks.Core.RunNextBlock("match", cache);
            }

            DBB.Blocks.Core.StoreOutputValue(undefined, "message", cache);

            return DBB.Blocks.Core.RunNextBlock("noMatch", cache);

        } catch (error) {
            const errorText =
                error && error.message
                    ? error.message
                    : String(error);

            DBB.Blocks.Core.StoreOutputValue(undefined, "message", cache);

            DBB.Blocks.Core.StoreOutputValue(errorText, "errorMessage", cache);

            return DBB.Blocks.Core.RunNextBlock("error", cache);
        }
    }
};
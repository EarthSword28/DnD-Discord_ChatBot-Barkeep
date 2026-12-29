
module.exports = {
    name: "OpenAI Conversation Context",

    description: "Adds out-of-character information to a persistent OpenAI conversation without generating a response.",

    category: "Barkeep AI",

    inputs: [
        {
            id: "action",
            name: "Action",
            description: "Executes this block.",
            types: ["action"]
        },
        {
            id: "api_key",
            name: "OpenAI API Key",
            description: "OpenAI API key.",
            types: ["text"],
            required: true
        },
        {
            id: "organization_id",
            name: "Organization ID",
            description: "Optional OpenAI organization ID.",
            types: ["text", "unspecified"]
        },
        {
            id: "conversation_id",
            name: "Conversation ID",
            description: "The persistent OpenAI conversation ID retrieved from the database. Leave empty to create a new conversation.",
            types: ["text", "unspecified"]
        },
        {
            id: "context",
            name: "Context",
            description: "The additional information to provide to the conversation. Accepts text, objects or lists.",
            types: [
                "text",
                "object",
                "list",
                "unspecified"
            ],
            required: true
        },
        {
            id: "context_type",
            name: "Context Type",
            description: "Optional classification of the information, such as memory, event, character information or system context.",
            types: ["text", "unspecified"]
        },
        {
            id: "source",
            name: "Source",
            description: "Optional source of the information, such as Database, Discord, Administrator or Memory System.",
            types: ["text", "unspecified"]
        }
    ],

    options: [],

    outputs: [
        {
            id: "action",
            name: "Action",
            description: "Runs after the context has been successfully added.",
            types: ["action"]
        },
        {
            id: "erroraction",
            name: "Action (Error)",
            description: "Runs when adding the context fails.",
            types: ["action"]
        },
        {
            id: "openai_conversation_id",
            name: "OpenAI Conversation ID",
            description: "The persistent OpenAI conversation ID.",
            types: ["text"]
        },
        {
            id: "openai_item_id",
            name: "OpenAI Item ID",
            description: "The ID of the newly created conversation item.",
            types: ["text", "unspecified"]
        },
        {
            id: "context_data",
            name: "Context Data",
            description: "The complete conversation item returned by OpenAI.",
            types: ["object", "unspecified"]
        },
        {
            id: "conversation_created",
            name: "Conversation Created",
            description: "Whether a new OpenAI conversation was created during this execution.",
            types: ["boolean"]
        },
        {
            id: "errormsg",
            name: "Error Message",
            description: "The error message if the operation fails.",
            types: ["text", "unspecified"]
        }
    ],

    async code(cache) {
        let conversation_id;

        try {
            const api_key = this.GetInputValue("api_key", cache);

            const organization_id = this.GetInputValue("organization_id", cache);

            conversation_id = this.GetInputValue("conversation_id", cache);

            let context = this.GetInputValue("context", cache);

            const context_type = this.GetInputValue("context_type", cache) || "Additional Information";

            const source = this.GetInputValue("source", cache) || "Barkeep";

            /*
             * Validate required inputs.
             */
            if (!api_key) {
                throw new Error("OpenAI API key is missing.");
            }

            if (
                context === undefined ||
                context === null ||
                context === ""
            ) {
                throw new Error("Context is missing.");
            }

            /*
             * Initialize the OpenAI client.
             */
            const OpenAI = require("openai");

            const client_options = {
                apiKey: api_key
            };

            if (organization_id) {
                client_options.organization =
                    organization_id;
            }

            const openai = new OpenAI(client_options);

            /*
             * Convert objects and lists into readable JSON.
             */
            if (typeof context !== "string") {
                context = JSON.stringify(
                    context,
                    null,
                    2
                );
            }

            /*
             * Format the information as out-of-character
             * context rather than a normal Discord message.
             */
            const formatted_context =
                "[OUT-OF-CHARACTER CONTEXT]\n" +
                "Type: " + context_type + "\n" +
                "Source: " + source + "\n\n" +
                "The following information is additional " +
                "context for this conversation. It is not " +
                "an in-character message and does not " +
                "require a response.\n\n" +
                context;

            /*
             * Create a conversation only if one does not
             * already exist.
             */
            let conversation_created = false;

            if (!conversation_id) {
                const conversation =
                    await openai.conversations.create();

                conversation_id = conversation.id;

                conversation_created = true;

                /*
                 * Expose the new ID immediately so it can
                 * still be recovered if adding context fails.
                 */
                this.StoreOutputValue(
                    conversation_id,
                    "openai_conversation_id",
                    cache
                );
            }

            /*
             * Add the information directly to the
             * persistent conversation.
             *
             * This does not generate an AI response.
             */
            const result =
                await openai.conversations.items.create(
                    conversation_id,
                    {
                        items: [
                            {
                                type: "message",
                                role: "user",
                                content: [
                                    {
                                        type: "input_text",
                                        text: formatted_context
                                    }
                                ]
                            }
                        ]
                    }
                );

            /*
             * Retrieve the created conversation item.
             */
            const created_item =
                result.data &&
                result.data.length > 0
                    ? result.data[0]
                    : null;

            /*
             * Store outputs.
             */
            this.StoreOutputValue(
                conversation_id,
                "openai_conversation_id",
                cache
            );

            this.StoreOutputValue(
                created_item
                    ? created_item.id
                    : null,
                "openai_item_id",
                cache
            );

            this.StoreOutputValue(
                created_item,
                "context_data",
                cache
            );

            this.StoreOutputValue(
                conversation_created,
                "conversation_created",
                cache
            );

            /*
             * Continue successful execution.
             */
            this.RunNextBlock("action", cache);

        } catch (error) {
            /*
             * Preserve the conversation ID even when
             * adding the context fails.
             */
            this.StoreOutputValue(
                conversation_id || null,
                "openai_conversation_id",
                cache
            );

            this.StoreOutputValue(
                error && error.message
                    ? error.message
                    : String(error),
                "errormsg",
                cache
            );

            this.RunNextBlock(
                "erroraction",
                cache
            );
        }
    }
};

module.exports = {
    name: "Generate Conversation Memory",

    description: "Analyzes new conversation messages and generates structured long-term memory operations and an updated conversation summary.",

    category: "Barkeep AI",

    inputs: [
        {
            "id": "action",
            "name": "Action",
            "description": "Executes this block.",
            "types": ["action"]
        },
        {
            "id": "api_key",
            "name": "OpenAI API Key",
            "description": "OpenAI API key.",
            "types": ["text"]
        },
        {
            "id": "organization_id",
            "name": "Organization ID",
            "description": "Optional OpenAI organization ID.",
            "types": ["text"]
        },
        {
            "id": "model",
            "name": "Model",
            "description": "OpenAI model to use.",
            "types": ["text"]
        },
        {
            "id": "conversation_context",
            "name": "Conversation Context",
            "description": "Information identifying the persistent V1 conversation.",
            "types": ["object", "text", "unspecified"]
        },
        {
            "id": "messages",
            "name": "New Messages",
            "description": "Messages that have not yet been processed for long-term memory.",
            "types": ["array", "object", "text", "unspecified"]
        },
        {
            "id": "existing_memories",
            "name": "Existing Memories",
            "description": "Current long-term memories for the conversation.",
            "types": ["array", "object", "text", "unspecified"]
        },
        {
            "id": "existing_summary",
            "name": "Existing Summary",
            "description": "Current conversation summary.",
            "types": ["text", "object", "unspecified"]
        },
        {
            "id": "memory_instructions",
            "name": "Memory Instructions",
            "description": "Optional additional instructions for memory generation.",
            "types": ["text"]
        }
    ],

    options: [],

    outputs: [
        {
            "id": "action",
            "name": "Action",
            "description": "Runs when memory generation succeeds.",
            "types": ["action"]
        },
        {
            "id": "erroraction",
            "name": "Action (Error)",
            "description": "Runs when memory generation fails.",
            "types": ["action"]
        },
        {
            "id": "memory_operations",
            "name": "Memory Operations",
            "description": "Structured CREATE, UPDATE, and DELETE memory operations.",
            "types": ["array", "object", "unspecified"]
        },
        {
            "id": "conversation_summary",
            "name": "Conversation Summary",
            "description": "Updated summary of the conversation.",
            "types": ["text"]
        },
        {
            "id": "processed_through_message_id",
            "name": "Processed Through Message ID",
            "description": "The last message included in this memory-generation run.",
            "types": ["text"]
        },
        {
            "id": "errormsg",
            "name": "Error Message",
            "description": "The error message if memory generation fails.",
            "types": ["text", "unspecified"]
        }
    ],

    async code(cache) {
        try {
            const api_key =
                this.GetInputValue("api_key", cache);

            const organization_id =
                this.GetInputValue(
                    "organization_id",
                    cache
                );

            const model_input =
                this.GetInputValue("model", cache);

            let conversation_context =
                this.GetInputValue(
                    "conversation_context",
                    cache
                );

            let messages =
                this.GetInputValue(
                    "messages",
                    cache
                );

            let existing_memories =
                this.GetInputValue(
                    "existing_memories",
                    cache
                );

            let existing_summary =
                this.GetInputValue(
                    "existing_summary",
                    cache
                );

            const memory_instructions =
                this.GetInputValue(
                    "memory_instructions",
                    cache
                ) || "";

            if (!api_key) {
                throw new Error("OpenAI API key is missing");
            }

            if (typeof conversation_context === "string") {
                try {
                    conversation_context =
                        JSON.parse(conversation_context);
                } catch (error) {
                    // Keep as string if it is not JSON.
                }
            }

            if (typeof messages === "string") {
                try {
                    messages = JSON.parse(messages);
                } catch (error) {
                    throw new Error(
                        "New Messages input is not valid JSON"
                    );
                }
            }

            if (typeof existing_memories === "string") {
                try {
                    existing_memories =
                        JSON.parse(existing_memories);
                } catch (error) {
                    throw new Error(
                        "Existing Memories input is not valid JSON"
                    );
                }
            }

            if (typeof existing_summary === "object" &&
                existing_summary !== null) {

                existing_summary =
                    JSON.stringify(existing_summary);
            }

            if (!Array.isArray(messages)) {
                throw new Error(
                    "New Messages must be an array"
                );
            }

            if (!Array.isArray(existing_memories)) {
                existing_memories = [];
            }

            /*
             * Nothing new to process.
             */
            if (messages.length === 0) {
                this.StoreOutputValue(
                    [],
                    "memory_operations",
                    cache
                );

                this.StoreOutputValue(
                    existing_summary || "",
                    "conversation_summary",
                    cache
                );

                this.StoreOutputValue(
                    null,
                    "processed_through_message_id",
                    cache
                );

                this.RunNextBlock("action", cache);

                return;
            }

            const OpenAI = require("openai");

            const client_options = {
                apiKey: api_key
            };

            if (organization_id) {
                client_options.organization =
                    organization_id;
            }

            const openai =
                new OpenAI(client_options);

            const model =
                model_input ||
                "gpt-5.6-luna";

            const last_message =
                messages[messages.length - 1];

            const processed_through_message_id =
                last_message &&
                (
                    last_message.message_id ||
                    last_message.discord_message_id
                )
                    ? String(
                        last_message.message_id ||
                        last_message.discord_message_id
                    )
                    : null;

            const prompt = `
You are maintaining the long-term memory of one persistent
Discord conversation.

The conversation may contain multiple Discord users.
Treat the conversation as one shared conversation.

Your task is to analyze ONLY the newly supplied messages,
compare them with the existing memories and summary, and
produce useful long-term memory updates.

Do NOT store ordinary greetings, jokes, temporary remarks,
or information that has no future usefulness.

Useful memories can include:
- stable preferences expressed by participants
- important decisions
- ongoing projects
- important facts established in the conversation
- recurring requirements
- important relationships between people, projects, or subjects
- facts that will help the assistant behave consistently later

Do not invent information.

For existing memories:
- CREATE when a genuinely new useful memory exists.
- UPDATE when an existing memory needs correction or refinement.
- DELETE when an existing memory is explicitly invalidated.
- Do not duplicate an existing memory.

The conversation summary should represent the current useful
state of the conversation, incorporating the previous summary
and the new messages.

${memory_instructions}
`;

            const input = [
                {
                    role: "user",
                    content:
                        prompt +
                        "\n\nCONVERSATION CONTEXT:\n" +
                        JSON.stringify(
                            conversation_context || {}
                        ) +
                        "\n\nEXISTING SUMMARY:\n" +
                        (
                            existing_summary ||
                            "(none)"
                        ) +
                        "\n\nEXISTING MEMORIES:\n" +
                        JSON.stringify(
                            existing_memories
                        ) +
                        "\n\nNEW MESSAGES:\n" +
                        JSON.stringify(
                            messages
                        )
                }
            ];

            const response =
                await openai.responses.create({
                    model: model,

                    input: input,

                    text: {
                        format: {
                            type: "json_schema",

                            name: "conversation_memory",

                            strict: true,

                            schema: {
                                type: "object",

                                additionalProperties: false,

                                properties: {
                                    memory_operations: {
                                        type: "array",

                                        items: {
                                            type: "object",

                                            additionalProperties: false,

                                            properties: {
                                                operation: {
                                                    type: "string",

                                                    enum: [
                                                        "CREATE",
                                                        "UPDATE",
                                                        "DELETE"
                                                    ]
                                                },

                                                memory_id: {
                                                    type: [
                                                        "string",
                                                        "null"
                                                    ]
                                                },

                                                memory_type: {
                                                    type: "string"
                                                },

                                                content: {
                                                    type: "string"
                                                },

                                                importance: {
                                                    type: "number"
                                                },

                                                source_message_ids: {
                                                    type: "array",

                                                    items: {
                                                        type: "string"
                                                    }
                                                }
                                            },

                                            required: [
                                                "operation",
                                                "memory_id",
                                                "memory_type",
                                                "content",
                                                "importance",
                                                "source_message_ids"
                                            ]
                                        }
                                    },

                                    conversation_summary: {
                                        type: "string"
                                    },

                                    processed_through_message_id: {
                                        type: [
                                            "string",
                                            "null"
                                        ]
                                    }
                                },

                                required: [
                                    "memory_operations",
                                    "conversation_summary",
                                    "processed_through_message_id"
                                ]
                            }
                        }
                    }
                });

            const output_text =
                response.output_text || "";

            if (!output_text) {
                throw new Error(
                    "OpenAI returned an empty memory response"
                );
            }

            let result;

            try {
                result =
                    JSON.parse(output_text);
            } catch (error) {
                throw new Error(
                    "OpenAI memory response was not valid JSON: " +
                    error.message
                );
            }

            const operations =
                Array.isArray(
                    result.memory_operations
                )
                    ? result.memory_operations
                    : [];

            this.StoreOutputValue(
                operations,
                "memory_operations",
                cache
            );

            this.StoreOutputValue(
                result.conversation_summary || "",
                "conversation_summary",
                cache
            );

            this.StoreOutputValue(
                result.processed_through_message_id ||
                    processed_through_message_id,
                "processed_through_message_id",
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

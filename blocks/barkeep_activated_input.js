module.exports = {
    name: "Activated Input",

    description: "Provides an input, only if the block gets activated.",

    category: "Barkeep AI",

    inputs: [
        {
            id: "action",
            name: "Action",
            description: "Acceptable Types: Action\n\nDescription: Executes this block.",
            types: ["action"]
        }
    ],

    options(data) {
        return [
            {
                id: "input_type",
                name: "Input Type",
                description: "The type of value for the input.",
                type: "SELECT",
                options: [
                    {
                        id: "text",
                        name: "Text"
                    },
                    {
                        id: "number",
                        name: "Number"
                    },
                    {
                        id: "bool",
                        name: "Bool"
                    }
                ]
            },
            data?.options?.input_type == "text" ?
                {
                    id: "text",
                    name: "text",
                    description: "The text to provide as an input.",
                    type: "TEXT"
                }
            : undefined,
            data?.options?.input_type == "number" ?
                {
                    id: "number",
                    name: "number",
                    description: "The number to provide as an input.",
                    type: "NUMBER"
                }
            : undefined,
            data?.options?.input_type == "bool" ?
                {
                    id: "bool",
                    name: "bool",
                    description: "The boolean to provide as an input.",
                    type: "CHECKBOX",
                    defaultValue: false
                }
            : undefined
        ]
    },

    outputs(data) {
        const inputType = data?.options?.input_type;
        return [
            {
                id: "action",
                name: "Action",
                description: "Executes the following blocks when this block finishes its task.",
                types: ["action"]
            },
            {
                id: "value",
                name: "Input Value",
                description: "The Value to provide as an input.",
                types: inputType == "text" ? ["text", "unspecified"] : inputType == "number" ? ["number", "unspecified"] : ["boolean", "unspecified"]
            }
        ]
    },

    code(cache) {
        const input_type = this.GetOptionValue("input_type", cache);
        let value;

        switch(input_type) {
            case "text":
                value = this.GetOptionValue("text", cache);
                break;
            case "number":
                value = this.GetOptionValue("number", cache);
                break;
            case "bool":
                value = this.GetOptionValue("bool", cache);
                break;
        }

        this.StoreOutputValue(value, "value", cache);
        this.RunNextBlock("action", cache);
    }
}
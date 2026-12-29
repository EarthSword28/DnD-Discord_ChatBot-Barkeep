module.exports = {
    name: "Switch Bool",

    description: "Compares the input boolean and returns only 1 of 2 values.",

    category: "Barkeep AI",

    inputs: [
        {
            id: "action",
            name: "Action",
            description: "Acceptable Types: Action\n\nDescription: Executes this block.",
            types: ["action"],
            required: true
        },
        {
            id: "input",
            name: "Input",
            description: "Acceptable Types: Unspecified, Undefined, Null, Object, Boolean, Date, Number, Text\n\nDescription: The input for the switch.",
            types: ["boolean", "unspecified"],
            required: true
        },
        {
            id: "value_1",
            name: "Value (True)",
            description: "Acceptable Types: Unspecified, Undefined, Null, Object, Boolean, Date, Number, Text\n\nDescription: The value to return if the boolean is true.",
            types: ["unspecified", "undefined", "null", "object", "boolean", "date", "number", "text", "list"]
        },
        {
            id: "value_2",
            name: "Value (False)",
            description: "Acceptable Types: Unspecified, Undefined, Null, Object, Boolean, Date, Number, Text\n\nDescription: The value to return if the boolean is flase.",
            types: ["unspecified", "undefined", "null", "object", "boolean", "date", "number", "text", "list"]
        }
    ],

    options: [],

    outputs: [
        {
            id: "action",
            name: "Action",
            description: "Executes the following blocks when this block finishes.",
            types: ["action"]
        },
        {
            id: "output",
            name: "Output",
            description: "One of the two input values.",
            types: ["unspecified", "undefined", "null", "object", "boolean", "date", "number", "text", "list"]
        }
    ],

    code(cache) {
        const value = this.GetInputValue("input", cache);
        const value_1 = this.GetInputValue("value_1", cache);
        const value_2 = this.GetInputValue("value_2", cache);

        this.StoreOutputValue(value ? value_1 : value_2, "output", cache);
        this.RunNextBlock("action", cache);
    }
}
module.exports = {
    name: "Switch Outputs",

    description: "Compares the input to the values, and only runs the output of the first matching case, or a fallback value.",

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
            description: "Acceptable Types: Unspecified, Undefined, Null, Object, Boolean, Date, Number, Text\n\nDescription: the input for the switch.",
            types: ["unspecified", "undefined", "null", "object", "boolean", "date", "number", "text", "list"],
            required: true
        },
        {
            id: "values",
            name: "Value",
            description: "Acceptable Types: Unspecified, Undefined, Null, Object, Boolean, Date, Number, Text\n\nDescription: The value to compare the 'Input' to.",
            types: ["unspecified", "undefined", "null", "object", "boolean", "date", "number", "text", "list"],
            multiInput: true
        },
        {
            id: "output_values",
            name: "Output",
            description: "Acceptable Types: Unspecified, Undefined, Null, Object, Boolean, Date, Number, Text\n\nDescription: The value to return for a matching input.",
            types: ["unspecified", "undefined", "null", "object", "boolean", "date", "number", "text", "list"],
            multiInput: true
        },
        {
            id: "fallback",
            name: "Fallback Value",
            description: "Acceptable Types: Unspecified, Undefined, Null, Object, Boolean, Date, Number, Text\n\nDescription: The fallback value to return if there are no matching inputs.",
            types: ["unspecified", "undefined", "null", "object", "boolean", "date", "number", "text", "list"]
        }
    ],

    options(data) {
        return [
            {
                id: "comparison",
                name: "No Match Output",
                description: "Description: Provide a separete output in case there is no match.",
                type: "CHECKBOX",
                defaultValue: false
            }
        ]
    },

    outputs(data) {
        const comparison = data?.options?.comparison || false;
        let outputs = [
            {
                id: "action",
                name: "Action",
                description: "Type: Action\n\nDescription: Runs this action if the 'input' matches a Value.",
                types: ["action"]
            }
        ]

        if (comparison === true) {
            outputs.push(
                {
                    id: "noMatchOutput",
                    name: "Action (no match)",
                    description: "Type: Action\n\nDescription: Runs this action if no 'input' matches a value.",
                    types: ["action"]
                }
            )
        }

        outputs.push(
            {
                id: "value",
                name: "Value",
                description: "The return value, either the matching input or the fallback value.",
                types: ["unspecified", "undefined", "null", "object", "boolean", "date", "number", "text", "list"]
            }
        )

        return outputs;
    },

    code(cache) {
        const comparison = this.GetOptionValue("comparison", cache) || false;
        const input = this.GetInputValue("input", cache);
        var values = this.GetInputValue("values", cache);
        var output_values = this.GetInputValue("output_values", cache);
        var fallback = this.GetInputValue("fallback", cache) || null;

        if (values.length < output_values.length) {
            output_values = output_values.splice(0, values.length);
            this.console("WARN", `The 'Switch Outputs' block (#${cache.index - 1}) has more outputs than inputs. This means that those extra outputs will never get triggered.`);
        };

        if (values.length > output_values.length) {
            this.console("WARN", `The 'Switch Outputs' block (#${cache.index - 1}) has more inputs than outputs. This means that those extra inputs will never get triggered.`);
        };

        let match_found = false;
        let output_value;

        for (const [index, value] of values.entries()) {
            if (value === input) {
                output_value = output_values[index];
                match_found = true;
                break;
            }
        }

        if (match_found === false) {
            output_value = fallback;
        }
        
        if (match_found === true || comparison === false) {
            this.RunNextBlock('action', cache);
            this.StoreOutputValue(output_value, "value", cache);
        } else {
            this.RunNextBlock('noMatchOutput', cache);
            this.StoreOutputValue(fallback, "value", cache);
        }
    }
}

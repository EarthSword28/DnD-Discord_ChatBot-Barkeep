module.exports = {
    name: "Compare/Transform Boolean",

    description: "Compares a boolean to a value and/or returns a transformed boolean value of the required type.",

    category: "Barkeep AI",

    inputs(data) {
        return [
            {
                id: "action",
                name: "Action",
                description: "Acceptable Types: Action\n\nDescription: Executes this block.",
                types: ["action"]
            },
            {
                id: "value",
                name: "Value",
                description: "Acceptable Types: Unspecified, Undefined, Null, Object, Boolean, Date, Number, Text, List\n\nDescription: The value to compare with the boolean.",
                types: ["unspecified", "undefined", "boolean", "number", "text"],
                required: true
            },
            {
                id: "compare_value",
                name: "Bool",
                description: "Acceptable Types: Boolean\n\nDescription: The boolean to compare the value with.",
                types: ["boolean", "unspecified", "undefined", "number", "text"]
            }
        ]
    },

    options(data) {
        return [
            {
                id: "output_type",
                name: "Output Type",
                description: "Description: The type of output value.",
                type: "SELECT",
                options: {
                    "bool": "boolean",
                    "uppercase": "text (uppercase)",
                    "lowercase": "text (lowercase)",
                    "number": "number (0 or 1)"
                }
            },
            {
                id: "comparison",
                name: "Compare",
                description: "Compare the value to the boolean.",
                type: "CHECKBOX",
                defaultValue: false
            },
            {
                id: "bool_value",
                name: "Bool Value",
                description: "The Boolean to compare the value to.",
                type: "CHECKBOX",
                defaultValue: false
            }
        ]
    },

    outputs(data) {
        const comparison = data?.options?.comparison || false;
        let outputs = [];

        if (comparison === false) {
            outputs.push(
                {
                    id: "action_output",
                    name: "Action",
                    description: "Type: Action\n\nDescription: Executes the following blocks when this block finishes its task.",
                    types: ["action"]
                },
                {
                    id: "output",
                    name: "Output",
                    description: "The (transformed) boolean input value.",
                    types: ["unspecified", "undefined", "boolean", "number", "text"]
                }
            );
        }
        else {
            outputs.push(
                {
                    id: "MatchAction",
                    name: "Action (match)",
                    description: "Type: Action\n\nDescription: Runs this action if the 'input' matches the boolean.",
                    types: ["action"]
                },
                {
                    id: "noMatchAction",
                    name: "Action (no match)",
                    description: "Type: Action\n\nDescription: Runs this action if the 'input' doesn't match the boolean.",
                    types: ["action"]
                },
                {
                    id: "output",
                    name: "Output",
                    description: "The (transformed) boolean comparison output value.",
                    types: ["unspecified", "undefined", "boolean", "number", "text"]
                }
            )
        }

        outputs.push(
            {
                id: "action_error",
                name: "Action (Error)",
                description: "Executes the following blocks when an error occurs.",
                types: ["action"],
            },
            {
                id: "error",
                name: "Error Message",
                description: "The error message.",
                types: ["text", "unspecified"],
            }
        );

        return outputs;
    },

    code(cache) {
        const value = this.GetInputValue("value", cache);
        const bool_comparison = this.GetInputValue("compare_value", cache) || null;
        const output_type = this.GetOptionValue("output_type", cache);
        const comparison = this.GetOptionValue("comparison", cache);
        const bool_choice = this.GetOptionValue("bool_value", cache);

        let input_bool;
        let output_bool;
        let output_value;
        let bool_value;

        function getBool(input_value) {
            let value_type = typeof input_value;

            if (value_type === "boolean") {
              return value;
            } 
            else if (value_type === "number") {
              if (value > 0) {
                  return true;
              }
              else {
                  return false;
              }
            }
            else if (value_type === "string") {
              let value_string = value.toLowerCase();

              if (value_string === "true") {
                  return true;
              }
              else {
                  return false;
              }
            }
            else {
                return null;
            }
        }

        if (bool_comparison !== null) {
            bool_value = getBool(bool_comparison);
        }
        else {
            bool_value = bool_choice;
        }

        try {
            input_bool = getBool(value);

            if (input_bool === null) {
                let err = "Unsuported input type.";
                this.StoreOutputValue(err, "error", cache);
                this.RunNextBlock("action_error", cache);
                return;
            }

            if (comparison === true) {
                if (input_bool === bool_value) {
                    output_bool = true;
                }
                else {
                    output_bool = false;
                }
            }
            else {
                output_bool = input_bool;
            }

            switch(output_type) {
                case "bool":
                    output_value = output_bool;
                    break;
                case "uppercase":
                    output_value = output_bool ? "TRUE" : "FALSE";
                    break;
                case "lowercase":
                    output_value = output_bool ? "true" : "false";
                    break;
                case "number":
                    output_value = output_bool ? 1 : 0;
                    break;
            }

            this.StoreOutputValue(output_value, "output", cache);

            if (comparison === true) {
                this.RunNextBlock(output_bool ? "MatchAction" : "noMatchAction", cache);
            }
            else {
                this.RunNextBlock("action_output", cache);
            }
        }
        catch (e) {
            this.StoreOutputValue(e.message, "error", cache);
            this.RunNextBlock("action_error", cache);
            return;
        }
    }
}
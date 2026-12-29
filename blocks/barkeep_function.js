module.exports = {
    name: "Function (With Callback)",

    description: "Executes a function and then returns the result with the corresponding function id.",

    category: "Barkeep AI",

    inputs: [
        {
            id: "action",
            name: "Action",
            description: "Acceptable Types: Action\n\nDescription: Executes this block.",
            types: ["action"]
        },
        {
            id: "ID",
            name: "ID",
            description: "An ID that will be returned after the function finishes.",
            types: ["text", "number", "unspecified"],
            required: true
        },
        {
            id: "values",
            name: "Values",
            description: "The variable(s) passed into the function.",
            types: ["unspecified", "undefined", "null", "object", "boolean", "date", "number", "text", "list"],
            multiInput: true
        }
    ],

    options: [],

    outputs: [
        {
            id: "action",
            name: "Action (Process)",
            description: "Type: Action\n\nDescription: Executes the following blocks as part of the function.",
            types: ["action"]
        },
        {
            id: "action2",
            name: "Action (Finish)",
            description: "Type: Action\n\nDescription: Executes the following blocks after completing the function.",
            types: ["action"]
        },
        {
            id: "ID",
            name: "ID",
            description: "The original ID supplied to the function.",
            types: ["text", "number", "unspecified"]
        },
        {
            id: "values",
            name: "Values",
            description: "The original variable(s) supplied to the function.",
            types: ["unspecified", "undefined", "null", "object", "boolean", "date", "number", "text", "list"],
            multiOutput: true
        },
        {
            id: "output",
            name: "Output",
            description: "The value returned by the function.",
            types: ["unspecified", "undefined", "null", "object", "boolean", "date", "number", "text", "list"]
        },
        {
            id: "loopblockdata",
            name: "Function Callback Block Data",
            description: "Type: Object\n\nDescription: CONNECT TO CALLBACK BLOCK ONLY! DO NOT USE THIS OUTPUT FOR ANYTHING ELSE!",
            types: ["object"]
        }
    ],

    callbackloop(cache, DBB) {

        // Return the original ID.
        DBB.Blocks.Core.StoreOutputValue(
            cache._ID,
            "ID",
            cache
        );

        // Return the value supplied by the callback.
        DBB.Blocks.Core.StoreOutputValue(
            cache._callbackValue,
            "output",
            cache
        );

        // Continue to the finish action.
        return DBB.Blocks.Core.RunNextBlock(
            "action2",
            cache
        );
    },

    code(cache, DBB) {
        // Store the original inputs.
        cache._ID = this.GetInputValue("ID", cache);
        const values = this.GetInputValue("values", cache);
        cache._variable = values;

        var outputs = cache.outputs.values;

        if (values.length < outputs.length) {
            outputs = outputs.splice(0, values.length);
            this.console("WARN", `The 'Function' block (#${cache.index - 1}) has more outputs than inputs. This means that those extra outputs will never get triggered.`);
        };

        if (values.length > outputs.length) {
            this.console("WARN", `The 'Function' block (#${cache.index - 1}) has more inputs than outputs. This means that those extra inputs will never get triggered.`);
        };

        // Initialize the callback result.
        cache._callbackValue = undefined;

        // Make the original variable available to the processing chain.
        DBB.Blocks.Core.StoreOutputValue(
            cache._variable,
            "values",
            cache
        );

        // Pass the block's cache to the callback block.
        DBB.Blocks.Core.StoreOutputValue(
            cache,
            "loopblockdata",
            cache
        );

        // Execute the processing action exactly once.
        return DBB.Blocks.Core.RunNextBlock(
            "action",
            cache
        );
    }
};
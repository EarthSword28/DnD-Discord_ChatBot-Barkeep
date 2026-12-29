module.exports = {
    name: "Function Callback Return",

    description: "Returns the value to the Function block and continues its execution.",

    category: "Barkeep AI",

    inputs: [
        {
            id: "action",
            name: "Action",
            description: "Acceptable Types: Action\n\nDescription: Executes this block.",
            types: ["action"]
        },
        {
            id: "loopblockdata",
            name: "Function Block Data",
            description: "The Function Block Data output from the Function.",
            types: ["object"],
            required: true
        },
        {
            id: "value",
            name: "Value",
            description: "The value to return to the original block.",
            types: ["unspecified", "undefined", "null", "object", "boolean", "date", "number", "text", "list"],
            required: true
        }
    ],

    options: [],

    outputs: [],

    async code(cache, DBB) {
        try {
            const loopData = this.GetInputValue(
                "loopblockdata",
                cache
            );

            if (!loopData || typeof loopData !== "object") {
                return DBB.Core.end({
                    message: "Single Callback Return received invalid Loop Block Data."
                }, true);
            }

            // Store the callback result.
            loopData._callbackValue = this.GetInputValue(
                "value",
                cache
            );

            // Return control to the original block.
            if (DBB.Blocks.cache.has(loopData.name)) {
                await require("./" + loopData.name + ".js")
                    .callbackloop(loopData, DBB);
            } else {
                DBB.Core.end({
                    message:
                        'The block "' +
                        loopData.name +
                        '" does not exist in the "blocks" folder. Update the blocks by going to "Project" menu -> "Update Blocks Folder" in Discord Bot Builder.'
                });
            }

        } catch (error) {
            DBB.Core.end({
                message: "An error occurred in Single Callback Return.",
                error: error
            }, true);
        }
    }
};
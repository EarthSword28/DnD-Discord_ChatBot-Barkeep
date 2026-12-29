module.exports = {
    name: "Loop Callback",

    description: "Adds an extracted item to the loop's new list and continues the loop. Connect this to Better Loop List (With Callback).",

    category: "Barkeep AI",

    inputs: [
        {
            id: "action",
            name: "Action",
            types: ["action"]
        },
        {
            id: "loopblockdata",
            name: "Loop Block Data",
            types: ["object"],
            required: true
        },
        {
            id: "item",
            name: "Item",
            description: "The extracted information to add to the new list. Usually an object.",
            types: [
                "unspecified",
                "undefined",
                "null",
                "object",
                "boolean",
                "date",
                "number",
                "text",
                "list"
            ],
            required: true
        },
        {
            id: "custom_position",
            name: "Custom Position",
            description: "The position where the item is inserted. Starts at 1. Only used with Custom Position.",
            types: ["number", "unspecified"]
        }
    ],

    options: [
        {
            id: "position_type",
            name: "Position Type",
            description: "The position where the extracted item is added.",
            type: "SELECT",
            options: {
                first: "First Position",
                last: "Last Position",
                random: "Random Position",
                custom: "Custom Position"
            }
        }
    ],

    outputs: [],

    async code(cache, DBB) {
        try {
            const loopData = this.GetInputValue(
                "loopblockdata",
                cache
            );

            if (!loopData || typeof loopData !== "object") {
                return DBB.Core.end({
                    message: "Loop Callback received invalid Loop Block Data."
                }, true);
            }

            // Make sure the result list exists.
            if (!Array.isArray(loopData._resultArray)) {
                loopData._resultArray = [];
            }

            const item = this.GetInputValue("item", cache);

            const positionType = this.GetOptionValue(
                "position_type",
                cache
            );

            switch (positionType) {
                case "first":
                    loopData._resultArray.unshift(item);
                    break;

                case "random":
                    loopData._resultArray.splice(
                        Math.round(
                            Math.random() *
                            loopData._resultArray.length
                        ),
                        0,
                        item
                    );
                    break;

                case "custom": {
                    const customPosition = parseInt(
                        this.GetInputValue("custom_position", cache)
                    );

                    const position = Number.isNaN(customPosition)
                        ? loopData._resultArray.length
                        : Math.max(0, customPosition - 1);

                    loopData._resultArray.splice(
                        position,
                        0,
                        item
                    );

                    break;
                }

                case "last":
                default:
                    loopData._resultArray.push(item);
                    break;
            }

            // Continue the loop using the original callback mechanism.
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
                message: "An error occurred in Loop Callback.",
                error: error
            }, true);
        }
    }
};
module.exports = {
    name: "Better Loop List (With Callback)",

    description: "Loops through a list and allows extracted objects to be added to a separate result list using Loop Callback.",

    category: "Barkeep AI",

    inputs: [
        {
            id: "action",
            name: "Action",
            types: ["action"]
        },
        {
            id: "list",
            name: "List",
            types: ["list", "unspecified"],
            required: true
        }
    ],

    options: [],

    outputs: [
        {
            id: "action",
            name: "Action (Loop)",
            types: ["action"]
        },
        {
            id: "action2",
            name: "Action (Finish)",
            types: ["action"]
        },
        {
            id: "index",
            name: "Position Number",
            types: ["number"]
        },
        {
            id: "value",
            name: "Item Value",
            types: ["unspecified"]
        },
        {
            id: "loopblockdata",
            name: "Loop Block Data",
            types: ["object"]
        },
        {
            id: "newlist",
            name: "New List",
            types: ["list"]
        }
    ],

    callbackloop(cache, DBB) {
        if (cache._index >= cache._array.length) {
            DBB.Blocks.Core.StoreOutputValue(
                cache._resultArray,
                "newlist",
                cache
            );

            return DBB.Blocks.Core.RunNextBlock("action2", cache);
        }

        DBB.Blocks.Core.StoreOutputValue(
            cache._index,
            "index",
            cache
        );

        DBB.Blocks.Core.StoreOutputValue(
            cache._array[cache._index],
            "value",
            cache
        );

        DBB.Blocks.Core.StoreOutputValue(
            cache,
            "loopblockdata",
            cache
        );

        cache._index++;

        DBB.Blocks.Core.RunNextBlock("action", cache);
    },

    code(cache, DBB) {
        const list = this.GetInputValue("list", cache);

        if (!Array.isArray(list)) {
            cache._array = [];
        } else {
            cache._array = list;
        }

        cache._index = 0;

        // Separate list where extracted objects will be stored.
        cache._resultArray = [];

        if (cache._array.length === 0) {
            DBB.Blocks.Core.StoreOutputValue(
                cache._resultArray,
                "newlist",
                cache
            );

            return DBB.Blocks.Core.RunNextBlock("action2", cache);
        }

        DBB.Blocks.Core.StoreOutputValue(
            cache._index,
            "index",
            cache
        );

        DBB.Blocks.Core.StoreOutputValue(
            cache._array[cache._index],
            "value",
            cache
        );

        cache._index++;

        DBB.Blocks.Core.StoreOutputValue(
            cache,
            "loopblockdata",
            cache
        );

        DBB.Blocks.Core.RunNextBlock("action", cache);
    }
};
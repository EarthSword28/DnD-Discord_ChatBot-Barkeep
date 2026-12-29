
module.exports = {
    name: "Create Subcommands",

    description: "Creates multiple slash command subcommands or subcommand groups from a list of names.",

    category: "Barkeep AI",

    inputs: [
        {
            id: "action",
            name: "Action",
            description: "Executes this block.",
            types: ["action"]
        },
        {
            id: "names",
            name: "Names",
            description: "A list of subcommand names to create. Required.",
            types: ["list", "unspecified"],
            required: true
        },
        {
            id: "desc",
            name: "Description",
            description: "The shared description for all subcommands. Required.",
            types: ["text", "unspecified"]
        },
        {
            id: "suboptions",
            name: "Subcommand Options",
            description: "The options list to add to each subcommand or group. Optional.",
            types: ["list", "unspecified"]
        },
        {
            id: "options",
            name: "Options",
            description: "An existing options list to append the created subcommands to. Optional.",
            types: ["list", "unspecified"]
        }
    ],

    options: [
        {
            id: "type",
            name: "Option Type",
            description: "The type of option to create.",
            type: "SELECT",
            options: {
                1: "Subcommand",
                2: "Subcommand Group"
            }
        },
        {
            id: "descc",
            name: "Description",
            description: "Shared description used when the Description input is empty.",
            type: "TEXT"
        }
    ],

    outputs: [
        {
            id: "action",
            name: "Action",
            description: "Executes the following blocks when this block finishes.",
            types: ["action"]
        },
        {
            id: "options",
            name: "Option(s)",
            description: "The updated options list containing all created subcommands.",
            types: ["list"]
        }
    ],

    code(cache) {
        const names = this.GetInputValue("names", cache);
        const desc = this.GetInputValue("desc", cache) || this.GetOptionValue("descc", cache);
        const suboptions = this.GetInputValue("suboptions", cache);
        let options = this.GetInputValue("options", cache);
        let type = this.GetOptionValue("type", cache) - 1;

        const types = [1,2];
        type = types[type];

        let option_list = [];

        // Create all subcommands.
        for (const item of names) {
            let option;

            option = {
                "type": type,
                "name": item.toLowerCase(),
                "description": desc,
                "options": suboptions
            };

            option_list.push(option);
        }

        if (!options) {
            options = option_list;
        }
        else {
            for (const item of option_list) {
                options.push(item);
            }
        }

        // Return the completed options list.
        this.StoreOutputValue(options, "options", cache);
        this.RunNextBlock("action", cache);
    }
};

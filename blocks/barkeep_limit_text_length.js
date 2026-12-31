module.exports = {
    name: "Limit Text",

    description: "Limits the text to a certain length",

    category: "Barkeep AI",

    inputs: [
        {
            "id": "action",
            "name": "Action",
            "description": "Acceptable Types: Action\n\nDescription: Executes this block.",
            "types": ["action"]
        },
        {
            "id": "iput_text",
            "name": "Text/List",
            "description": "Acceptable Types: Text, List, Unspecified\n\nDescription: The text to limit.",
            "types": ["text", "unspecified"],
            "required": true
        },
        {
            "id": "end",
            "name": "End",
            "description": "Acceptable Types: Number, Unspecified\n\nDescription: The number that specifies where to end the selection. Use negative numbers to select from the end of the text. Default: Selects through the end of the text.",
            "types": ["number", "unspecified"]
        }
    ],

    options: [
        {
            "id": "eend",
            "name": "End",
            "description": "Acceptable Types: Number, Unspecified\n\nDescription: The number that specifies where to end the selection. Use negative numbers to select from the end of the text. Default: Selects through the end of the text.",
            "type": "NUMBER"
        }
    ],

    outputs: [
        {
            "id": "action",
            "name": "Action",
            "description": "Type: Action\n\nDescription: Executes the following blocks when this block finishes its task.",
            "types": ["action"]
        },
        {
            "id": "output_text",
            "name": "Text/List",
            "description": "Types: Text, List\n\nDescription: The text or list resulting from the selection.",
            "types": ["text", "list"]
        }
    ],

    code(cache) {
        const iput_text = String(this.GetInputValue("iput_text", cache));
        const end = parseInt(this.GetInputValue("end", cache)) || Number(this.GetOptionValue("eend", cache));

        var output_text = iput_text;

        if (iput_text.length() >= end) {
            output_text = iput_text.slice(0, end) + "...";
        }

        this.StoreOutputValue(output_text, "output_text", cache);
        this.RunNextBlock("action", cache);
    }
}
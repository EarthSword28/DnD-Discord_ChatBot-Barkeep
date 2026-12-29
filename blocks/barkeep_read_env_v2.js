
module.exports = {
    name: "Read .env Variable V2",

    description:
        "Reads a single variable from the .env file located in the bot data folder.",

    category: "Barkeep AI",

    inputs(data) {
        return [
            {
                id: "action",
                name: "Action",
                description: "Executes this block.",
                types: ["action"]
            },
            {
                id: "data_folder",
                name: "Data Folder",
                description:
                    "Optional. The folder containing the .env file. Defaults to the bot's working directory.",
                types: ["text", "unspecified"],
                required: false
            },
            {
                id: "variable_name",
                name: "Variable Name",
                description:
                    "The name of the variable to retrieve from the .env file.",
                types: ["text", "unspecified"],
                required: false
            }
        ];
    },

    options(data) {
        return [
            {
                id: "variable_name",
                name: "Variable Name",
                description:
                    "The name of the variable to retrieve from the .env file.",
                type: "TEXT_LINE"
            }
        ];
    },

    outputs(data) {
        return [
            {
                id: "action",
                name: "Action",
                description:
                    "Executes the following blocks when this block finishes successfully.",
                types: ["action"]
            },
            {
                id: "erroraction",
                name: "Action (Error)",
                description:
                    "Executes the following blocks when an error occurs.",
                types: ["action"]
            },
            {
                id: "value",
                name: "Value",
                description:
                    "The value stored in the requested .env variable.",
                types: ["text", "unspecified"]
            },
            {
                id: "errormsg",
                name: "Error Message",
                description:
                    "The error message if the .env file or requested variable could not be read.",
                types: ["text"]
            }
        ];
    },

    async code(cache) {
        try {
            const fs = require("fs/promises");
            const path = require("path");
            const dotenv = require("dotenv");

            /*
             * Get the variable name from the input
             * or the block option.
             */
            const variableName =
                this.GetInputValue("variable_name", cache) ||
                this.GetOptionValue("variable_name", cache);

            /*
             * Get the data folder.
             */
            let dataFolder =
                this.GetInputValue("data_folder", cache);

            if (!dataFolder) {
                dataFolder = process.cwd();
            }

            /*
             * Validate the variable name.
             */
            if (
                typeof variableName !== "string" ||
                !/^[A-Za-z_][A-Za-z0-9_]*$/.test(variableName)
            ) {
                throw new Error(
                    "Invalid environment variable name."
                );
            }

            /*
             * Resolve the .env file path.
             */
            const envFile = path.resolve(
                dataFolder,
                ".env"
            );

            /*
             * Read the actual .env file.
             */
            let envFileContents;

            try {
                envFileContents = await fs.readFile(
                    envFile,
                    "utf8"
                );
            } catch (error) {
                throw new Error(
                    `Unable to read the .env file at: ${envFile}`
                );
            }

            /*
             * Parse the .env file using dotenv.
             */
            const parsedEnv = dotenv.parse(
                envFileContents
            );

            /*
             * Check whether the requested variable exists.
             *
             * Use hasOwnProperty so that an empty value
             * (e.g. MY_VALUE=) is still considered valid.
             */
            if (
                !Object.prototype.hasOwnProperty.call(
                    parsedEnv,
                    variableName
                )
            ) {
                throw new Error(
                    `Environment variable "${variableName}" was not found in the .env file.`
                );
            }

            /*
             * Retrieve the variable value.
             */
            const value = parsedEnv[variableName];

            /*
             * Store the output value.
             */
            this.StoreOutputValue(
                value,
                "value",
                cache
            );

            /*
             * Continue to the next block.
             */
            this.RunNextBlock(
                "action",
                cache
            );

        } catch (error) {

            /*
             * Store the error message.
             */
            const errorMessage =
                error instanceof Error
                    ? error.message
                    : "An unknown error occurred while reading the .env file.";

            this.StoreOutputValue(
                errorMessage,
                "errormsg",
                cache
            );

            /*
             * Trigger the error action.
             */
            this.RunNextBlock(
                "erroraction",
                cache
            );
        }
    }
};
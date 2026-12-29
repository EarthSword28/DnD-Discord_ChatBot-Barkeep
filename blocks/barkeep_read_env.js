module.exports = {
    name: "Read .env Variable (legacy)",

    description:
        "Reads a single variable from the .env file located in the bot data folder.",

    category: "Barkeep AI",

    inputs(data) {
        return [
            {
                id: "action",
                name: "Action",
                description:
                    "Executes this block.",
                types: ["action"]
            },
            {
                id: "data_folder",
                name: "Data Folder",
                description:
                    "Optional. The folder containing the .env file. If left empty, the bot's data folder (<bot location>) is used.",
                types: ["text", "unspecified"],
                required: true
            },
            {
                id: "variable_name",
                name: "Variable Name",
                description:
                    "The name of the variable to retrieve from the .env file.",
                types: ["text", "unspecified"],
                required: false
            }
        ]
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
        ]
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
        ]
    },

    async code(cache) {
        try {
            const fs = require("fs/promises");
            const path = require("path");

            /*
             * Get inputs.
             *
             * The variable name can either come from the input
             * or from the block option.
             */
            const variableName =
                this.GetInputValue("variable_name", cache) ||
                this.GetOptionValue("variable_name", cache);

            /*
             * Optional data folder.
             *
             * If no folder is supplied, use:
             *
             * <bot location>/data
             */
            let dataFolder = this.GetInputValue("data_folder", cache);

            if (!dataFolder) {
                dataFolder = process.cwd();
            }

            /*
             * Validate the variable name.
             *
             * This prevents accidentally treating the supplied
             * value as a path or arbitrary text.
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
             * The .env file is always named ".env".
             */
            const envFile = path.join(dataFolder, ".env");

            /*
             * Read the .env file.
             */
            let envFileContents;

            try {
                envFileContents = await fs.readFile(
                    envFile,
                    "utf8"
                );
            } catch (error) {
                throw new Error(
                    "Unable to read the .env file."
                );
            }

            /*
             * Remove a UTF-8 BOM if one exists.
             */
            envFileContents = envFileContents.replace(/^\uFEFF/, "");

            /*
             * Parse the .env file.
             */
            const lines = envFileContents.split(/\r?\n/);

            let found = false;
            let value = undefined;

            for (let line of lines) {
                line = line.trim();

                /*
                 * Ignore empty lines and comments.
                 */
                if (!line || line.startsWith("#")) {
                    continue;
                }

                /*
                 * Support:
                 *
                 * KEY=value
                 * export KEY=value
                 */
                if (line.startsWith("export ")) {
                    line = line.substring(7).trim();
                }

                const equalsIndex = line.indexOf("=");

                if (equalsIndex === -1) {
                    continue;
                }

                const key = line
                    .substring(0, equalsIndex)
                    .trim();

                if (key !== variableName) {
                    continue;
                }

                value = line
                    .substring(equalsIndex + 1)
                    .trim();

                /*
                 * Remove matching surrounding quotes.
                 *
                 * Examples:
                 *
                 * KEY="hello"
                 * KEY='hello'
                 */
                if (
                    value.length >= 2 &&
                    (
                        (
                            value.startsWith('"') &&
                            value.endsWith('"')
                        ) ||
                        (
                            value.startsWith("'") &&
                            value.endsWith("'")
                        )
                    )
                ) {
                    value = value.substring(
                        1,
                        value.length - 1
                    );
                }

                found = true;
                break;
            }

            if (!found) {
                throw new Error(
                    `Environment variable "${variableName}" was not found in the .env file.`
                );
            }

            /*
             * Return the value.
             *
             * IMPORTANT:
             * Do not console.log this value because it may
             * contain a password, API key, token, etc.
             */
            this.StoreOutputValue(
                value,
                "value",
                cache
            );

            this.RunNextBlock(
                "action",
                cache
            );

        } catch (error) {

            /*
             * Do not include the retrieved value in the
             * error output.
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

            this.RunNextBlock(
                "erroraction",
                cache
            );
        }
    }
}

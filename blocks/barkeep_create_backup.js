module.exports = {
    name: "Create Backup",

    description: "Creates a persistent JSON backup file and calculates its SHA-256 checksum.",

    category: "Barkeep AI",

    inputs: [
        {
            "id": "action",
            "name": "Action",
            "description": "Executes this block.",
            "types": ["action"]
        },
        {
            "id": "backup_root",
            "name": "Backup Root",
            "description": "Master backup_files directory.",
            "types": ["text"]
        },
        {
            "id": "backup_data",
            "name": "Backup Data",
            "description": "Data to store in the backup.",
            "types": ["object", "text", "unspecified"]
        },
        {
            "id": "backup_name",
            "name": "Backup Name",
            "description": "Optional backup file name without extension.",
            "types": ["text"]
        }
    ],

    options: [],

    outputs: [
        {
            "id": "action",
            "name": "Action",
            "description": "Runs after the backup is created successfully.",
            "types": ["action"]
        },
        {
            "id": "erroraction",
            "name": "Action (Error)",
            "description": "Runs when the backup fails.",
            "types": ["action"]
        },
        {
            "id": "backup_file_name",
            "name": "Backup File Name",
            "description": "Name of the backup file.",
            "types": ["text"]
        },
        {
            "id": "backup_location",
            "name": "Backup Location",
            "description": "Location relative to the master backup_files directory.",
            "types": ["text"]
        },
        {
            "id": "backup_file_size",
            "name": "Backup File Size",
            "description": "Backup file size in bytes.",
            "types": ["number"]
        },
        {
            "id": "checksum",
            "name": "Checksum",
            "description": "SHA-256 checksum of the backup file.",
            "types": ["text"]
        },
        {
            "id": "backup_data",
            "name": "Backup Data",
            "description": "The original backup data.",
            "types": ["object", "text", "unspecified"]
        },
        {
            "id": "errormsg",
            "name": "Error Message",
            "description": "The error message if backup creation fails.",
            "types": ["text", "unspecified"]
        }
    ],

    async code(cache) {
        try {
            const fs = require("fs/promises");
            const path = require("path");
            const crypto = require("crypto");

            const backup_root =
                this.GetInputValue("backup_root", cache);

            let backup_data =
                this.GetInputValue("backup_data", cache);

            const backup_name_input =
                this.GetInputValue("backup_name", cache);

            if (!backup_root) {
                throw new Error("Backup root directory is missing");
            }

            if (backup_data === undefined ||
                backup_data === null) {
                throw new Error("Backup data is missing");
            }

            if (typeof backup_data !== "string") {
                backup_data =
                    JSON.stringify(
                        backup_data,
                        null,
                        2
                    );
            }

            const now = new Date();

            const year =
                String(now.getUTCFullYear());

            const month =
                String(now.getUTCMonth() + 1)
                    .padStart(2, "0");

            const day =
                String(now.getUTCDate())
                    .padStart(2, "0");

            const timestamp =
                now.toISOString()
                    .replace(/:/g, "-")
                    .replace(/\./g, "-");

            let backup_file_name =
                backup_name_input;

            if (!backup_file_name) {
                backup_file_name =
                    "backup_" + timestamp;
            }

            /*
             * Prevent accidental path traversal through
             * the user-provided backup name.
             */
            backup_file_name =
                path.basename(backup_file_name);

            if (!backup_file_name.endsWith(".json")) {
                backup_file_name += ".json";
            }

            const relative_directory =
                path.join(
                    year,
                    month,
                    day
                );

            const backup_directory =
                path.join(
                    backup_root,
                    relative_directory
                );

            await fs.mkdir(
                backup_directory,
                {
                    recursive: true
                }
            );

            const file_path =
                path.join(
                    backup_directory,
                    backup_file_name
                );

            await fs.writeFile(
                file_path,
                backup_data,
                "utf8"
            );

            const file_buffer =
                await fs.readFile(file_path);

            const checksum =
                crypto
                    .createHash("sha256")
                    .update(file_buffer)
                    .digest("hex");

            const stats =
                await fs.stat(file_path);

            const backup_location =
                path.join(
                    relative_directory,
                    backup_file_name
                );

            this.StoreOutputValue(
                backup_file_name,
                "backup_file_name",
                cache
            );

            this.StoreOutputValue(
                backup_location,
                "backup_location",
                cache
            );

            this.StoreOutputValue(
                stats.size,
                "backup_file_size",
                cache
            );

            this.StoreOutputValue(
                checksum,
                "checksum",
                cache
            );

            this.StoreOutputValue(
                backup_data,
                "backup_data",
                cache
            );

            this.RunNextBlock("action", cache);

        } catch (error) {
            console.log(error);

            this.StoreOutputValue(
                error && error.message
                    ? error.message
                    : String(error),
                "errormsg",
                cache
            );

            this.RunNextBlock("erroraction", cache);
        }
    }
};

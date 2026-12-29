module.exports = {
    name: "Find Scheduled Timer By ID",

    description: "Finds a scheduled timer by its custom ID and routes the result.",

    category: "Barkeep AI",

    inputs: [
        {
            id: "action",
            name: "Action",
            description: "Acceptable Types: Action\n\nDescription: Executes this block.",
            types: ["action"]
        },
        {
            id: "customId",
            name: "Custom ID",
            description: "The custom ID for the scheduled timer.",
            types: ["text", "unspecified"]
        }
    ],

    options: [
        {
            id: "customId",
            name: "Custom ID",
            description: "The custom ID for the scheduled timer.",
            type: "TEXT"
        }
    ],

    outputs: [
        {
            id: "actionFound",
            name: "Action If Timer Found",
            description: "Executes when the timer is found.",
            types: ["action"]
        },
        {
            id: "actionNotFound",
            name: "Action If Timer Not Found",
            description: "Executes when the timer is not found.",
            types: ["action"]
        },
        {
            id: "actionError",
            name: "Action If Error",
            description: "Executes when an error occurs.",
            types: ["action"]
        },
        {
            id: "customId",
            name: "Custom ID",
            description: "The custom ID of the scheduled timer.",
            types: ["text"]
        },
        {
            id: "content",
            name: "Content",
            description: "The content of the scheduled timer.",
            types: ["text"]
        },
        {
            id: "time",
            name: "Time",
            description: "The time the scheduled timer is set to run.",
            types: ["date", "text", "unspecified"]
        },
        {
            id: "job",
            name: "Schedule Job",
            description: "The Schedule Job object.",
            types: ["object", "unspecified"]
        },
        {
            id: "removedOnFinish",
            name: "Remove Job on Finished?",
            description: "Whether the job is removed once it is finished.",
            types: ["boolean"]
        },
        {
            id: "rememberSchedule",
            name: "Save Schedule?",
            description: "Whether the timer is saved after a bot restart.",
            types: ["boolean"]
        },
        {
            id: "errormsg",
            name: "Error Message",
            description: "Contains the error message if an error occurs.",
            types: ["text"]
        }
    ],

    async code(cache, DBB) {
        try {
            const inputCustomId = this.GetInputValue("customId", cache);
            const optionCustomId = this.GetOptionValue("customId", cache);

            const customId = inputCustomId || optionCustomId;

            if (!customId) {
                this.StoreOutputValue(
                    "No custom ID was provided.",
                    "errormsg",
                    cache
                );

                this.RunNextBlock("actionError", cache);
                return;
            }

            const schedulerTimer = DBB.Dependencies?.SchedulerTimer;

            if (!schedulerTimer) {
                this.StoreOutputValue(
                    "SchedulerTimer dependency is unavailable.",
                    "errormsg",
                    cache
                );

                this.RunNextBlock("actionError", cache);
                return;
            }

            const job = schedulerTimer.getJob(customId);

            if (!job) {
                this.RunNextBlock("actionNotFound", cache);
                return;
            }

            this.StoreOutputValue(
                customId,
                "customId",
                cache
            );

            this.StoreOutputValue(
                job.content,
                "content",
                cache
            );

            this.StoreOutputValue(
                job.time,
                "time",
                cache
            );

            this.StoreOutputValue(
                job.job,
                "job",
                cache
            );

            this.StoreOutputValue(
                job.removedOnFinish,
                "removedOnFinish",
                cache
            );

            this.StoreOutputValue(
                job.rememberSchedule,
                "rememberSchedule",
                cache
            );

            this.RunNextBlock("actionFound", cache);

        } catch (error) {
            this.StoreOutputValue(
                error?.stack || error?.message || String(error),
                "errormsg",
                cache
            );

            this.RunNextBlock("actionError", cache);
        }
    }
};
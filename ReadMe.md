# Barkeep Bot

## Description
This AI Chatbot was developed for a D&D roleplaying server to be used as the NPC barkeep. It is designed to be small scale and for use in a single text channel at a time, without conversations spilling over in different threads/channels. It is able to hold multiple conversations at the same time, as long as these never interact with eachother.
This bot is designed for personal use insteat of commercial use, so some of its features may still be lacking at the moment.

## Commands

### Slash Commands
``/backup overview``        (Admin command) View the amount of time between backups.

``/backup create``          (Admin command) Create a new backup.

``/setup``                  (Admin command) Setup the Bot on the server.

``/economy``                (Admin command) Setup the economy on the server.

``/summary``                (Admin command) Create a new Summary/Memory entry.

``/balance <user>``         (Moderate Members permission required.) View a users cash balance.

``/channel add <channel>``  (Admin command) Add the bot to a Thread or Text Channel. ``channel``: The Text Channel/Thread to add the bot to.

``/channel remove (channel)`` (Admin command) Remove the bot from a Thread or Text Channel. ``channel``: The Text Channel/Thread to remove the bot from, defaults to the current channel.

``/channel edit <option> <enabled> (channel)``  (Admin command) Edit the bot permissions for a certain Text Channel/Thread. ``option``: 1 of the following options {all: all permissions, chat: use the AI chatbot feature, economy: use the server economy commands, keep-alive: revive the Thread if it gets archived for inactivity} ``enabled``: (True/False) is the bot permission enabled or not. ``channel``: The Text Channel/Thread to edit the bot permissions in, defaults to the current channel.

``/channel view (channel)`` (Admin command) View the current bot permissions in a Thread/Text Channel. ``channel``: The Text Channel/Thread to view the bot permissions in, defaults to the current channel.

``/context <context> (type) attachment`` (Admin command)   Give additional Out Of Character information/context to the bot. ``context``: The information/context to give to the bot. ``type``: The type of information sent (optional). ``attachment``: Any files that can give additional context.

``/context-link <channel>``   (Admin command)   Link the "Who's Who" channel to the RP channel. (Must be used in context channel.) ``channel``: The RP channel to link the "Who's Who" channel to.

``/character``                Call a modal to add the character description to the AI conversation.

``/npc``                      Call a modal to add the NPC description to the AI conversation.

``/barkeep``                  Call a modal to add the Bot NPC description to the AI conversation.

``/edit <character>``         Call a modal to edit an earlier character or NPC description and update the AI conversation. ``character``: The Name of the character to edit. (Must be the exact name given in the earlier message.)


### Prefix Commands
``!prefix <new prefix>``    View the bot prefix, or change the prefix if you have Manage Server permission. Use ```default``` to set the prefix back to the default of u! or ! (Admin command)


### Hybrid Commands
``rename``                        (Admin command) Give the bot a new display name.

``add-money <user> <amount>``     (Admin command) Add money to a users cash balance.

``remove-money <user> <amount>``  (Admin command) Remove money from a users cash balance or bank.

``bal``                           View your own cash balance.

``dep/deposit <amount>``          Deposit a certain amount of money to your bank.

``with/withdrawh <amount>``       Withdraw a certain amount of money from bank.

``spend <amount> (reason)``       Spend a certain amount of money.


### Test Commands (Temporary)
``reset``                   (Slash command) Reset the work time for the user.

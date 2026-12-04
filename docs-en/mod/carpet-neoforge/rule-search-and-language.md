---
title: Rule Search and Language
description: Find rules using case-insensitive suggestions and set the language for console output.
sidebar_position: 1
---

## Find rules by part of their name

Type any part of a rule's ID after `/carpet ` and press Tab. For example, type `/carpet STONE` and select `chainStone` or `renewableBlackstone`. Suggestions ignore case and insert the full rule ID with its original capitalization. Use that full ID when entering a command by hand.

Rule names in `/carpet setDefault` and `/carpet removeDefault` use the same completion. Search by the rule ID even when the menu shows a translated name.

## Choose the output language

Carpet rule names, descriptions, categories, and command messages with translations follow the executing player's Minecraft language. Two players with different language settings can see different text for the same rule.

- **Players** choose their language under **Options → Language** in Minecraft.
- **Server console, RCON, and command blocks** use the Carpet `language` rule. Its default is `en_us`. For example, enter `carpet setDefault language zh_cn` in the server console to use Simplified Chinese and keep the setting across restarts.

Bundled languages include English (`en_us`), French (`fr_fr`), Argentinian Spanish (`es_ar`), Brazilian Portuguese (`pt_br`), Simplified Chinese (`zh_cn`), and Traditional Chinese (`zh_tw`). Missing translations can fall back to English. Commands, rule IDs, and option values keep their original spelling.

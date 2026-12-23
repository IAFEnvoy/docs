---
title: Event graph viewer
description: Open an exported Causality event graph locally in your browser and trace causes and consequences.
sidebar_position: 9
hide_table_of_contents: true
---

import CausalityViewerWidget from '@site/src/components/CausalityViewerWidget';

Drop the [`events-*.json` produced by `/causality export`](./administration.md) into the tool below, or use **Open JSON file**. The browser reads the file locally and does not upload it.

<CausalityViewerWidget />

Use `#event-number` to find an event or `@object-number` to find a participant. Dot mode preserves the tick intervals; card mode favors readability. Lower the page limit if the graph is crowded.

The interface initially follows the documentation language and can be switched in the viewer. Original chronicle text is not automatically translated. If the export includes localized name and date variants, select them separately under **Historical name language**.

**Offline use:** Open `viewer.html` from the export directory, or extract `causality-viewer.html` from the root of the mod JAR and open it. Both are self-contained English and Simplified Chinese HTML files and do not require an internet connection.

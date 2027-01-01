# Catalog findings

1. A search for “row level security” missed the hyphenated feature name. Normalize both query and indexed text, including whitespace introduced by HTML formatting. Keep the test for both spellings.
2. Inherited labels on pale and dark sections failed the contrast check. Apply the mint foreground on dark backgrounds and a deeper green on light backgrounds. Check the entire site when changing shared styles.
3. The expanded catalog also appeared in search metadata and the workflow. Checking the visible headings alone would leave old claims behind. Include the description, title and related product copy in scope checks.
4. The public overview failed a no-scripts assertion. Inspecting the live DOM revealed an external CDN analytics beacon. Check for retired controls and local app scripts separately so the test catches a reintroduced catalog without treating host instrumentation as application code.
5. Selecting the diagram by its new visible link text failed because aria-label overrode the link text. Let the visible caption name the link and exercise the link by its accessible name.
6. The deployed hero still had a check mark. Response headers and the computed pseudo-element showed a cached stylesheet. A query keyed to the CSS revision returned the correct bytes. Update that parameter on all pages when editing shared styles.
7. Sentence segmentation split the platform name .NET at the leading period. Count punctuation at word boundaries and check the connector names independently to keep technical terms intact.

# Form to Table — Complete Submit Loop

This sample demonstrates the complete flow using the existing Form v13 and Table v21 APIs.

1. Enter Item Name, Category, Quantity, and Amount.
2. Click **Submit**.
3. Form v13 extracts the named controls into a business object.
4. The `onSubmit` callback converts the numeric values and pushes the object into `appState.data`.
5. The callback calls `table.repaintBody({ data: appState.data })`.
6. The new record should appear as the final row without rebuilding the whole Table.

The sample deliberately keeps the data array in one place: `appState.data`.

Serve the repository root (the directory containing `examples/`) and open:

`/examples/v16/formToTable/`

The Table v21 bundle is loaded from the published KeshavSoft CDN, matching the existing multiple-presentations example. The sample requires network access to load that bundle and Bootstrap.

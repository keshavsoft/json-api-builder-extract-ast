import columns from "./columns.json" with { type: "json" };

async function getData() {
    const response = await fetch("/api/v1/clinics/show");
    if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const data = await response.json();
    console.log(data);
    return data;
};

const start = async () => {
    try {
        const TableClass = window.ks?.jsonToDom?.table?.class?.Table;
        if (!TableClass) {
            console.error("Table class not found on window.ks");
            return;
        }
        const data = await getData();

        // Table 1: Data & options in constructor; type & container in render()
        const table = new TableClass({
            data,
            columns,
            options: {
                search1: {
                    showLabel: true,
                    showHelper: true,
                    showInput: true
                },
                options1: {
                    showButton: true,
                    showEditButton: true,
                    showDeleteButton: true
                },
                serial: true
            }
        });

        table.render({
            targetContainerId: "table-container-1",
            type: "simple"
        });
    } catch (err) {
        console.error("Error rendering v10 tables:", err);
    }
};

start();
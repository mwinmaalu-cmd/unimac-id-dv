const csvText = await response.text();

function parseCSV(text) {

    const rows = [];
    let row = [];
    let value = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {

        const char = text[i];
        const next = text[i + 1];

        if (char === '"') {

            if (inQuotes && next === '"') {
                value += '"';
                i++;
            }
            else {
                inQuotes = !inQuotes;
            }

        } else if (char === ',' && !inQuotes) {

            row.push(value);
            value = "";

        } else if (
            (char === '\n' || char === '\r') &&
            !inQuotes
        ) {

            if (char === '\r' && next === '\n') {
                i++;
            }

            row.push(value);

            if (row.length > 1 || row[0] !== "") {
                rows.push(row);
            }

            row = [];
            value = "";

        } else {

            value += char;
        }
    }

    row.push(value);

    if (row.length) {
        rows.push(row);
    }

    return rows;
}

const data = parseCSV(csvText);

const headers = data[0].map(h => h.trim());

for (let i = 1; i < data.length; i++) {

    const row = data[i];

    const record = {};

    headers.forEach((h, index) => {
        record[h] = (row[index] || "").trim();
    });

    const id = record["Staff_ID"];

    if (id === staffId.trim()) {

        const fullName   = record["Full_Name"];
        const photoPath  = record["Photo_Path"];
        const institute  = record["Institute"];
        const campus     = record["Campus"];
        const department = record["Department"];
        const designation= record["Designation"];
        const status     = record["Status"];

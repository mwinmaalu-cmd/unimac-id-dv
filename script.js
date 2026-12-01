async function loadProfile() {

    const params = new URLSearchParams(window.location.search);
    const staffId = params.get("id");

    const content = document.getElementById("content");

    if (!staffId) {

        content.innerHTML = `
            <img class="logo" id="logo" alt="UniMAC Logo">

            <h2>UniMAC Staff Digital Verification System</h2>

            <p>
                Please scan a UniMAC Staff ID Card QR Code to verify a staff member.
            </p>
        `;

        document.getElementById("logo").src =
            "UniMAC_Images/unimac-logo.png";

        return;
    }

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

            }
            else if (char === ',' && !inQuotes) {

                row.push(value);
                value = "";

            }
            else if (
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
            }
            else {

                value += char;
            }
        }

        row.push(value);

        if (row.length) {
            rows.push(row);
        }

        return rows;
    }

    try {

        const response = await fetch(
            "staff_database.csv?v=" + Date.now()
        );

        if (!response.ok) {
            throw new Error("Unable to load staff database.");
        }

        const csvText = await response.text();

        const data = parseCSV(csvText);

        if (data.length < 2) {
            throw new Error("Staff database is empty.");
        }

        const headers = data[0].map(h =>
            h.replace(/^\uFEFF/, "").trim()
        );

        for (let i = 1; i < data.length; i++) {

            const row = data[i];

            const record = {};

            headers.forEach((header, index) => {

                record[header] = (
                    row[index] || ""
                ).trim();

            });

            const id = record["Staff_ID"];

            if (id === staffId.trim()) {

                const fullName =
                    record["Full_Name"];

                const photoPath =
                    record["Photo_Path"];

                const institute =
                    record["Institute"];

                const campus =
                    record["Campus"];

                const department =
                    record["Department"];

                const designation =
                    record["Designation"];

                const status =
                    record["Status"];

                const photoFile =
                    photoPath.split(/[\\/]/).pop();

                const today = new Date();

                const verificationDate =
                    today.toLocaleDateString();

                const verificationTime =
                    today.toLocaleTimeString();

                const verificationRef =
                    "UNIMAC-" + id;

                content.innerHTML = `
                    <img class="logo" id="logo" alt="UniMAC Logo">

                    <h2>
                        <span class="verification-check">✓</span>
                        UNIMAC STAFF VERIFIED
                    </h2>

                    <img id="staffPhoto" alt="Staff Photo">

                    <h3>${fullName}</h3>

                    <div class="info-block">
                        <div class="info-label">Staff ID</div>
                        <div class="info-value">${id}</div>
                    </div>

                    <div class="info-block">
                        <div class="info-label">Institute</div>
                        <div class="info-value">${institute || "N/A"}</div>
                    </div>

                    <div class="info-block">
                        <div class="info-label">Campus</div>
                        <div class="info-value">${campus || "N/A"}</div>
                    </div>

                    <div class="info-block">
                        <div class="info-label">Department</div>
                        <div class="info-value">${department || "N/A"}</div>
                    </div>

                    <div class="info-block">
                        <div class="info-label">Designation</div>
                        <div class="info-value">${designation || "N/A"}</div>
                    </div>

                    <div class="info-block">
                        <div class="info-label">Status</div>
                        <div class="active">${status}</div>
                    </div>

                    <div class="info-block">
                        <div class="info-label">Verified On</div>
                        <div class="info-value">${verificationDate}</div>
                    </div>

                    <div class="info-block">
                        <div class="info-label">Verified At</div>
                        <div class="info-value">${verificationTime}</div>
                    </div>

                    <div class="info-block">
                        <div class="info-label">Verification Reference</div>
                        <div class="info-value">${verificationRef}</div>
                    </div>

                    <div class="button-container">

                        <button class="action-btn print-btn"
                                onclick="window.print()">
                            Print Profile
                        </button>

                        <button class="action-btn back-btn"
                                onclick="history.back()">
                            Back
                        </button>

                    </div>

                    <div class="footer">
                        <strong>
                            UniMAC Staff Digital Verification System
                        </strong>
                        <br>
                        ICT Directorate
                        <br>
                        University of Media, Arts and Communication (UniMAC)
                        <br><br>
                        This profile is generated from the official UniMAC Staff Database.
                    </div>
                `;

                document.getElementById("logo").src =
                    "UniMAC_Images/unimac-logo.png";

                document.getElementById("staffPhoto").src =
                    "ID_Photos/" + photoFile;

                return;
            }
        }

        content.innerHTML = `
            <h3>Staff Record Not Found</h3>
            <p>The supplied Staff ID does not exist in the database.</p>
        `;

    }
    catch (error) {

        console.error(error);

        content.innerHTML = `
            <h3>Error Loading Staff Data</h3>
            <p>${error.message}</p>
        `;
    }
}

loadProfile();


const scanButton = document.getElementById("scanButton");
const inputText = document.getElementById("inputText");
const results = document.getElementById("results");
const fileInput = document.getElementById("fileInput");

// Prevent HTML injection when displaying dynamic values
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// Handle TXT file upload

fileInput.addEventListener("change", async function () {
    const file = fileInput.files[0];

    if (!file) return;

    // Check file extension
    if (!file.name.toLowerCase().endsWith(".txt")) {
        results.textContent = "Please select a TXT file.";
        fileInput.value = "";
        return;
    }

    // Check file size (1 MB maximum)
    if (file.size > 1024 * 1024) {
        results.textContent = "File is too large. Maximum allowed size is 1 MB.";
        fileInput.value = "";
        return;
    }

    try {
        const fileContent = await file.text();

        // Check empty file
        if (fileContent.trim() === "") {
            results.textContent = "The selected TXT file is empty.";
            fileInput.value = "";
            return;
        }

        // Check maximum text length
        if (fileContent.length > 50000) {
            results.textContent =
                "File content exceeds the 50,000 character limit.";
            fileInput.value = "";
            return;
        }

        inputText.value = fileContent;

        results.textContent =
            "File loaded successfully. Click Scan for Sensitive Data.";

    } catch (error) {
        results.textContent = "Unable to read the selected file.";
        fileInput.value = "";
    }
});

// Display professional scan report

function displayResults(data) {
    const riskLevel = data.risk.risk_level;
    const riskScore = Number(data.risk.risk_score);
    const safeScore = Math.max(0, Math.min(100, riskScore));

    const riskClass = riskLevel.toLowerCase();
    const findings = Array.isArray(data.findings) ? data.findings : [];

    let findingsHTML = "";

    if (findings.length === 0) {
        findingsHTML = `
            <div class="no-findings">
                <span>✓</span>
                <div>
                    <strong>No supported patterns detected</strong>
                    <p>No supported sensitive data patterns were found.</p>
                </div>
            </div>
        `;
    } else {
        findingsHTML = findings.map(function (item) {
            return `
                <div class="finding-item">
                    <div class="finding-details">
                        <strong>${escapeHTML(item.type)}</strong>
                        <p>${escapeHTML(item.masked_value)}</p>
                    </div>
                    <span class="finding-badge">DETECTED</span>
                </div>
            `;
        }).join("");
    }

    results.innerHTML = `
        <div class="report-header">
            <div class="report-title-group">
                <span class="report-label">SECURITY ANALYSIS REPORT</span>
                <h3>Scan Analysis Complete</h3>
                <p>Your document security assessment is ready.</p>
            </div>

            <div class="report-actions">
                <span class="completed-badge">✓ Completed</span>
                <button id="downloadPdfButton" class="download-pdf-button">
                    ↓ Download PDF
                </button>
            </div>
        </div>

        <div class="result-grid">
            <div class="result-card">
                <span>Total Findings</span>
                <strong>${Number(data.total_findings) || 0}</strong>
                <small>Sensitive items detected</small>
            </div>

            <div class="result-card">
                <span>Risk Level</span>
                <strong class="risk-${escapeHTML(riskClass)}">
                    ${escapeHTML(riskLevel)}
                </strong>
                <small>Overall security risk</small>
            </div>

            <div class="result-card">
                <span>Risk Score</span>
                <strong>${safeScore}<small>/100</small></strong>
                <small>Calculated risk score</small>
            </div>
        </div>

        <div class="risk-section">
            <div class="risk-heading">
                <div>
                    <strong>Risk Assessment</strong>
                    <p>Overall document risk level</p>
                </div>
                <span>${safeScore}%</span>
            </div>

            <div class="risk-track">
                <div class="risk-fill risk-fill-${escapeHTML(riskClass)}"
                     style="width: ${safeScore}%">
                </div>
            </div>
        </div>

        <div class="classification-section">
            <div>
                <strong>ML Text Classification</strong>
                <p>Machine learning prediction</p>
            </div>
            <span class="classification-value">
                ${escapeHTML(data.ml_prediction)}
            </span>
        </div>

        <div class="findings-section">
            <div class="findings-heading">
                <div>
                    <h3>Detected Information</h3>
                    <p>Review the sensitive data identified in your document.</p>
                </div>
                <span class="findings-count">${findings.length} Found</span>
            </div>

            <div class="findings-list">
                ${findingsHTML}
            </div>
        </div>

        <div class="report-note">
            <strong>Security Note</strong>
            <p>
                Detection is limited to supported email, phone number,
                credit/debit card number and password-like patterns.
                A clean result does not guarantee that a document contains
                no sensitive information.
            </p>
        </div>
    `;

    // Show an alert for High or Critical risk
    const notificationsEnabled =
        localStorage.getItem("dataguard_alerts") !== "disabled";

    if (
        notificationsEnabled &&
        (riskLevel === "High" || riskLevel === "Critical")
    ) {
        alert("Security Alert: " + riskLevel + " risk detected!");
    }

    // PDF download functionality
    const downloadButton = document.getElementById("downloadPdfButton");

    downloadButton.addEventListener("click", function () {

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        doc.setFontSize(20);
        doc.text("DataGuard AI", 20, 20);

        doc.setFontSize(14);
        doc.text("Sensitive Data Scan Report", 20, 32);

        doc.setFontSize(10);
        doc.text("Generated: " + new Date().toLocaleString(), 20, 42);

        doc.setFontSize(13);
        doc.text("Scan Summary", 20, 58);

        doc.setFontSize(11);
        doc.text("Total Findings: " + findings.length, 20, 70);
        doc.text("Risk Level: " + riskLevel, 20, 80);
        doc.text("Risk Score: " + safeScore + "/100", 20, 90);
        doc.text("ML Prediction: " + data.ml_prediction, 20, 100);

        doc.setFontSize(13);
        doc.text("Detected Information", 20, 118);

        doc.setFontSize(10);

        let yPosition = 130;

        findings.forEach(function (item, index) {

            const lines = doc.splitTextToSize(
                (index + 1) + ". " + item.type + ": " + item.masked_value,
                170
            );

            if (yPosition + (lines.length * 6) > 270) {
                doc.addPage();
                yPosition = 20;
            }

            doc.text(lines, 20, yPosition);
            yPosition += lines.length * 6 + 5;
        });

        if (yPosition > 250) {
            doc.addPage();
            yPosition = 20;
        }

        doc.setFontSize(9);

        const disclaimer =
            "Detection is limited to supported email, phone number, credit/debit card number and password-like patterns. A clean result does not guarantee that a document contains no sensitive information.";

        doc.text(
            doc.splitTextToSize(disclaimer, 170),
            20,
            yPosition + 10
        );

        doc.save("DataGuard_AI_Scan_Report.pdf");
    });
}



// Scan button handler

scanButton.addEventListener("click", async function () {

    const text = inputText.value.trim();

    // Check whether the input is empty
    if (!text) {
        alert("Please enter some text to scan");
        return;
    }

    // Check maximum input length
    if (text.length > 50000) {
        alert("Input is too large. Please enter text within 50,000 characters.");
        return;
    }

    scanButton.disabled = true;
    scanButton.textContent = "Scanning...";

    results.textContent = "Analyzing your text. Please wait...";

    try {
        const response = await fetch("/scan", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ text: text })
        });

        let data;

        try {
            data = await response.json();
        } catch (error) {
            throw new Error("Invalid response from server. Please try again.");
        }

        if (!response.ok) {
            throw new Error(data.error || "Scan failed.");
        }

        displayResults(data);

        // Refresh dashboard information after a successful scan
        loadDashboardStats();
        loadScanHistory();
        loadAnalytics();

    } catch (error) {
        results.textContent = "Unable to scan: " + error.message;

    } finally {
        scanButton.disabled = false;
        scanButton.textContent = "Scan for Sensitive Data →";
    }
});

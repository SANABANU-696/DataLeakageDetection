
// Select all sidebar navigation links
const navLinks = document.querySelectorAll(".nav-link");

// Select all dashboard sections
const sections = document.querySelectorAll(".dashboard-section");

// Update active navigation when a link is clicked
navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        navLinks.forEach(function (item) {
            item.classList.remove("active");
        });

        link.classList.add("active");
    });
});

// Update active navigation while scrolling
window.addEventListener("scroll", function () {
    let currentSection = "";

    sections.forEach(function (section) {
        const sectionTop = section.offsetTop - 150;

        if (window.scrollY >= sectionTop) {
            currentSection = section.getAttribute("id");
        }
    });

    navLinks.forEach(function (link) {
        link.classList.remove("active");

        if (link.getAttribute("href") === "#" + currentSection) {
            link.classList.add("active");
        }
    });
});

// Load scan history from the backend
async function loadScanHistory() {

    const historyTableBody = document.getElementById("historyTableBody");
    const historyTotalScans = document.getElementById("historyTotalScans");

    try {

        const response = await fetch("/history");

        if (!response.ok) {
            throw new Error("Unable to load scan history");
        }

        const data = await response.json();

        historyTotalScans.textContent = data.total_scans;

        if (data.history.length === 0) {
            historyTableBody.innerHTML = `
                <tr>
                    <td colspan="6">No scan history available.</td>
                </tr>
            `;
            return;
        }

        historyTableBody.innerHTML = data.history.map(scan => `
            <tr>
                <td>#${scan.id}</td>
                <td>${scan.scan_date}</td>
                <td>${scan.total_findings}</td>
                <td>${scan.risk_level}</td>
                <td>${scan.risk_score}/100</td>
                <td>${scan.ml_prediction}</td>
            </tr>
        `).join("");

    } catch (error) {

        console.error("History loading error:", error);

        historyTableBody.innerHTML = `
            <tr>
                <td colspan="6">Unable to load scan history.</td>
            </tr>
        `;
    }
}


// Refresh history when button is clicked
document.getElementById("refreshHistory").addEventListener("click", loadScanHistory);


// Load history when dashboard opens
loadScanHistory();

// Load live dashboard statistics
async function loadDashboardStats() {

    try {

        const response = await fetch("/stats");

        if (!response.ok) {
            throw new Error("Unable to load dashboard statistics");
        }

        const stats = await response.json();

        // Update total scans
        document.getElementById("totalScans").textContent =
            stats.total_scans;

        // Update total detected findings
        document.getElementById("totalFindings").textContent =
            stats.total_findings;

        // Update high-risk scans
        document.getElementById("highRiskScans").textContent =
            stats.high_risk_scans;

    } catch (error) {

        console.error("Dashboard statistics error:", error);

    }
}


// Load statistics when dashboard opens
loadDashboardStats();

// Store chart objects
let riskChartInstance = null;
let findingsChartInstance = null;


// Load analytics data and display charts
async function loadAnalytics() {

    try {

        // Request analytics data
        const response = await fetch("/analytics");

        if (!response.ok) {
            throw new Error("Unable to load analytics data");
        }

        const data = await response.json();

        // Keep all risk categories visible, even when count is zero
        const riskLevels = ["Low", "Medium", "High", "Critical"];

        const riskCounts = riskLevels.map(level =>
            data.risk_distribution[level] || 0
        );

        const findingsCounts = riskLevels.map(level =>
            data.findings_distribution[level] || 0
        );


        
        // Create Risk Distribution Doughnut Chart
        const riskCanvas = document.getElementById("riskChart");

        if (riskCanvas) {

            if (riskChartInstance) {
                riskChartInstance.destroy();
            }

            riskChartInstance = new Chart(riskCanvas, {
                type: "doughnut",

                data: {
                    labels: riskLevels,

                    datasets: [{
                        label: "Number of Scans",
                        data: riskCounts,
                        backgroundColor: [
                            "#38bdf8",
                            "#f43f5e",
                            "#fb923c",
                            "#facc15"
                        ],
                        borderColor: "#142235",
                        borderWidth: 4,
                        hoverOffset: 8
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: "72%",
                    radius: "85%",

                    plugins: {
                        legend: {
                            position: "bottom",
                            labels: {
                                color: "#cbd5e1",
                                padding: 18,
                                boxWidth: 12,
                                font: {
                                    size: 12
                                }
                            }
                        }
                    }
                }
            });
        }



        
        // Create Findings Overview Bar Chart
        const findingsCanvas = document.getElementById("findingsChart");

        if (findingsCanvas) {

            if (findingsChartInstance) {
                findingsChartInstance.destroy();
            }

            findingsChartInstance = new Chart(findingsCanvas, {
                type: "bar",

                data: {
                    labels: riskLevels,

                    datasets: [{
                        label: "Detected Findings",
                        data: findingsCounts,
                        backgroundColor: [
                            "#38bdf8",
                            "#f43f5e",
                            "#fb923c",
                            "#facc15"
                        ],
                        borderRadius: 8,
                        maxBarThickness: 45
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false,

                    plugins: {
                        legend: {
                            display: false
                        }
                    },

                    scales: {
                        x: {
                            ticks: {
                                color: "#cbd5e1"
                            },
                            grid: {
                                display: false
                            }
                        },

                        y: {
                            beginAtZero: true,
                            ticks: {
                                color: "#94a3b8",
                                precision: 0
                            },
                            grid: {
                                color: "rgba(148, 163, 184, 0.12)"
                            }
                        }
                    }
                }
            });
        }



        // Load summary statistics
        const statsResponse = await fetch("/stats");

        if (!statsResponse.ok) {
            throw new Error("Unable to load analytics summary");
        }

        const stats = await statsResponse.json();

        document.getElementById("analyticsTotalScans").textContent =
            stats.total_scans;

        document.getElementById("analyticsTotalFindings").textContent =
            stats.total_findings;

        document.getElementById("analyticsHighRisk").textContent =
            stats.high_risk_scans;


    } catch (error) {

        console.error("Analytics loading error:", error);

    }
}


// Load analytics when dashboard opens
loadAnalytics();

// ===== NOTIFICATION SETTINGS =====

const alertToggle = document.getElementById("alertToggle");

// Load saved notification preference
const savedAlerts = localStorage.getItem("dataguard_alerts");

if (savedAlerts === "disabled") {
    alertToggle.checked = false;
}

// Save preference when the switch changes
alertToggle.addEventListener("change", function () {
    localStorage.setItem(
        "dataguard_alerts",
        alertToggle.checked ? "enabled" : "disabled"
    );
});




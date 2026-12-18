
/* =========================================
   LIFE SIMULATION ENGINE
   DEVELOPER CONSOLE
========================================= */

const logs = [];

export function logMessage(type, message, details = null) {

    const entry = {
        timestamp: new Date().toISOString(),
        type,
        message,
        details
    };

    logs.push(entry);

    console.log(
        "[LIFE][" + type.toUpperCase() + "]",
        message,
        details || ""
    );

    return entry;
}

export function getLogs() {
    return [...logs];
}

export function clearLogs() {
    logs.length = 0;
}

export function renderConsole(character) {

    const entries = getLogs();

    return `
        <div class="stack">

            <div class="card">
                <div class="card-title">
                    SIMULATION DIAGNOSTICS
                </div>

                <div class="data-row">
                    <span class="data-label">Character ID</span>
                    <strong class="data-value">
                        ${character?.id || "NONE"}
                    </strong>
                </div>

                <div class="data-row">
                    <span class="data-label">Simulation phase</span>
                    <strong class="data-value">
                        ${character?.simulation.phase || "Inactive"}
                    </strong>
                </div>

                <div class="data-row">
                    <span class="data-label">Event records</span>
                    <strong class="data-value">
                        ${character?.events.length || 0}
                    </strong>
                </div>

                <div class="data-row">
                    <span class="data-label">Keyword records</span>
                    <strong class="data-value">
                        ${character?.keywords.initialCount || 0}
                    </strong>
                </div>
            </div>

            <div class="card">
                <div class="card-title">
                    SYSTEM LOG
                </div>

                <div class="console">

                    ${
                        entries.length
                        ? entries.map(entry => `
                            <div class="console-line">
                                <span class="console-muted">
                                    [${new Date(entry.timestamp)
                                        .toLocaleTimeString()}]
                                </span>

                                <span class="${
                                    entry.type === "error"
                                    ? "console-error"
                                    : entry.type === "success"
                                    ? "console-success"
                                    : "console-muted"
                                }">
                                    [${entry.type.toUpperCase()}]
                                </span>

                                ${entry.message}
                            </div>
                        `).join("")
                        : '<div class="console-muted">No system activity recorded.</div>'
                    }

                </div>
            </div>

        </div>
    `;
}


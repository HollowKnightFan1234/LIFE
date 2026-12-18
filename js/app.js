
/* =========================================
   LIFE SIMULATION ENGINE
   MAIN APPLICATION
   Version 0.2.0
========================================= */

import {
    createCharacter,
    saveCharacter,
    loadCharacter,
    exportCharacter,
    importCharacter
} from "./character.js";

import {
    addEvent,
    beginPregnancy,
    advanceDay,
    advanceDays,
    togglePause
} from "./simulation.js";

import {
    logMessage,
    renderConsole
} from "./console.js";


const state = {
    character: null,
    activePage: "simulation",
    mode: "standard"
};

const modes = [
    "standard",
    "advanced",
    "developer"
];

const page = document.getElementById("page-view");


function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function formatDate(date) {
    if (!date) return "Not assigned";

    return new Date(date + "T12:00:00")
        .toLocaleDateString();
}

function commit() {
    if (state.character) {
        saveCharacter(state.character);
    }
}

function setCharacter(character) {
    state.character = character;
    commit();
    render();

    logMessage("success", "Character loaded into application.");
}


// =========================================
// NAVIGATION
// =========================================

function navigate(destination) {

    state.activePage = destination;

    document.querySelectorAll(".navigation button")
        .forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.page === destination
            );
        });

    render();
}


// =========================================
// CHARACTER PROFILE
// =========================================

function renderCharacterPanel() {

    const panel = document.querySelector(".character-panel");

    const character = state.character;

    if (!character) {
        panel.innerHTML = `
            <div class="panel-heading">CHARACTER PROFILE</div>

            <div class="empty-character">
                <div class="avatar">?</div>
                <h3>No character generated</h3>
                <p>Create a new life to begin.</p>
            </div>
        `;
        return;
    }

    panel.innerHTML = `
        <div class="panel-heading">
            CHARACTER PROFILE
        </div>

        <div class="empty-character">
            <div class="avatar">
                ${character.identity.name.charAt(0).toUpperCase()}
            </div>

            <h3>${escapeHTML(character.identity.name)}</h3>

            <p>${escapeHTML(character.simulation.phase)}</p>
        </div>

        <div class="statistics">

            <div>
                <span>Age</span>
                <strong>${
                    character.identity.birthDate
                    ? "Born"
                    : "Unborn"
                }</strong>
            </div>

            <div>
                <span>Location</span>
                <strong>${escapeHTML(character.location.city)}</strong>
            </div>

            <div>
                <span>Country</span>
                <strong>${escapeHTML(character.location.country)}</strong>
            </div>

            <div>
                <span>Family</span>
                <strong>2 parents</strong>
            </div>

            <div>
                <span>Life records</span>
                <strong>${character.events.length}</strong>
            </div>

        </div>
    `;
}


// =========================================
// SIMULATION PAGE
// =========================================

function renderSimulation() {

    const character = state.character;

    if (!character) {
        return `
            <div class="welcome">

                <div class="welcome-label">
                    WELCOME TO LIFE
                </div>

                <h2>A life is waiting<br>to be generated.</h2>

                <p>
                    Create a family, generate a new character
                    and begin a simulation spanning an entire
                    human lifetime.
                </p>

                <button class="primary-button" id="create-button">
                    CREATE NEW LIFE →
                </button>

            </div>

            <div class="event-area">
                <h3>EVENT STREAM</h3>
                <p>No active simulation.</p>
            </div>
        `;
    }

    const events = character.events;

    return `
        <div class="welcome">

            <div class="welcome-label">
                SIMULATION / ${escapeHTML(character.simulation.phase)}
            </div>

            <h2>${escapeHTML(character.identity.name)}</h2>

            <p>
                Simulation date:
                ${formatDate(character.simulation.date)}
                <br>
                Current phase:
                ${escapeHTML(character.simulation.phase)}
            </p>

            <div class="stack">

                ${
                    character.simulation.phase === "pre-conception"
                    ? `
                        <button class="primary-button" id="begin-pregnancy">
                            BEGIN PREGNANCY →
                        </button>
                    `
                    : ""
                }

                ${
                    character.simulation.phase === "pregnancy"
                    ? `
                        <div class="data-row">
                            <span class="data-label">Gestation day</span>
                            <strong>${character.simulation.gestationDay} / 280</strong>
                        </div>

                        <div class="progress-track">
                            <div class="progress-fill"
                                style="width:${
                                    character.simulation.gestationDay / 280 * 100
                                }%">
                            </div>
                        </div>
                    `
                    : ""
                }

                ${
                    character.simulation.phase !== "born"
                    ? `
                        <div class="flex" style="gap:8px; flex-wrap:wrap">
                            <button class="decision-button" id="advance-day">
                                + 1 DAY
                            </button>

                            <button class="decision-button" id="advance-month">
                                + 30 DAYS
                            </button>

                            <button class="decision-button" id="pause-button">
                                ${character.simulation.paused ? "RESUME" : "PAUSE"}
                            </button>
                        </div>
                    `
                    : `
                        <div class="badge success">
                            Birth recorded
                        </div>
                    `
                }

            </div>

        </div>

        <div class="event-area">

            <h3>EVENT HISTORY</h3>

            ${
                events.length
                ? events.slice().reverse().map(event => `
                    <div class="event-card">
                        <div class="event-meta">
                            ${formatDate(event.date)} ·
                            ${escapeHTML(event.type)}
                        </div>

                        <h3>${escapeHTML(event.title)}</h3>

                        <p>${escapeHTML(event.description)}</p>
                    </div>
                `).join("")
                : "<p>No events recorded yet.</p>"
            }

        </div>
    `;
}


// =========================================
// CHARACTER PAGE
// =========================================

function renderCharacter() {

    const c = state.character;

    if (!c) return "<div class='welcome'><h2>No character exists.</h2></div>";

    return `
        <div class="welcome">
            <div class="welcome-label">CHARACTER DATABASE</div>
            <h2>${escapeHTML(c.identity.name)}</h2>
            <p>Character ID: ${c.id}</p>
        </div>

        <div class="event-area">
            <h3>IDENTITY</h3>

            <div class="data-row">
                <span class="data-label">Name</span>
                <strong>${escapeHTML(c.identity.name)}</strong>
            </div>

            <div class="data-row">
                <span class="data-label">Birth date</span>
                <strong>${formatDate(c.identity.birthDate)}</strong>
            </div>

            <div class="data-row">
                <span class="data-label">Simulation phase</span>
                <strong>${escapeHTML(c.simulation.phase)}</strong>
            </div>

            <div class="data-row">
                <span class="data-label">Generation seed</span>
                <strong>${c.metadata.generationSeed}</strong>
            </div>
        </div>
    `;
}


// =========================================
// RELATIONSHIPS PAGE
// =========================================

function renderRelationships() {

    const c = state.character;

    if (!c) return "<div class='welcome'><h2>No family generated.</h2></div>";

    return `
        <div class="welcome">
            <div class="welcome-label">SOCIAL DATABASE</div>
            <h2>Family relationships</h2>
            <p>People connected to the character.</p>
        </div>

        <div class="event-area">

            <h3>PARENTS</h3>

            ${c.family.parents.map(parent => `
                <div class="event-card">
                    <div class="event-meta">
                        ${escapeHTML(parent.role)}
                    </div>

                    <h3>${escapeHTML(parent.name)}</h3>

                    <p>Age: ${parent.age}</p>
                    <p>Generation: Hybrid</p>
                </div>
            `).join("")}

            <h3>OTHER RELATIONSHIPS</h3>
            <p>Additional family and social relationships will be generated later.</p>

        </div>
    `;
}


// =========================================
// TIMELINE PAGE
// =========================================

function renderTimeline() {

    const c = state.character;

    if (!c) return "<div class='welcome'><h2>No timeline available.</h2></div>";

    return `
        <div class="welcome">
            <div class="welcome-label">CHRONOLOGICAL RECORD</div>
            <h2>Life timeline</h2>
            <p>Every recorded event in chronological order.</p>
        </div>

        <div class="event-area">

            ${
                c.events.length
                ? c.events.map(event => `
                    <div class="event-card">
                        <div class="event-meta">
                            ${formatDate(event.date)}
                        </div>
                        <h3>${escapeHTML(event.title)}</h3>
                        <p>${escapeHTML(event.description)}</p>
                    </div>
                `).join("")
                : "<p>No recorded events.</p>"
            }

        </div>
    `;
}


// =========================================
// SETTINGS PAGE
// =========================================

function renderSettings() {

    return `
        <div class="welcome">
            <div class="welcome-label">CONFIGURATION</div>
            <h2>Simulation settings</h2>
            <p>Manage your simulation and character files.</p>
        </div>

        <div class="event-area stack">

            <h3>CHARACTER MANAGEMENT</h3>

            <button class="decision-button" id="export-character">
                EXPORT CHARACTER FILE
            </button>

            <label class="decision-button" for="import-file">
                IMPORT CHARACTER FILE
            </label>

            <input type="file" id="import-file"
                accept=".json,.life.json" class="hidden">

            <button class="decision-button" id="save-character">
                SAVE CHARACTER
            </button>

        </div>
    `;
}


// =========================================
// MAIN RENDERER
// =========================================

function render() {

    if (!page) return;

    const renderers = {
        simulation: renderSimulation,
        character: renderCharacter,
        relationships: renderRelationships,
        timeline: renderTimeline,
        console: () => renderConsole(state.character),
        settings: renderSettings
    };

    page.innerHTML = renderers[state.activePage]();

    renderCharacterPanel();

    document.querySelector(".mode-button").textContent =
        state.mode.toUpperCase() + " MODE";
}


// =========================================
// CHARACTER CREATION WINDOW
// =========================================

function openCreationWindow() {

    const modal = document.createElement("div");

    modal.className = "modal-overlay";
    modal.id = "creation-modal";

    modal.innerHTML = `
        <div class="modal">

            <div class="flex-between">
                <h2>Create a new life</h2>
                <button id="close-modal" class="decision-button">
                    CLOSE
                </button>
            </div>

            <p>
                Establish the initial family and location
                before the character's conception.
            </p>

            <form id="creation-form" class="stack">

                <label>Character name (optional)</label>
                <input class="text-input"
                    name="name"
                    placeholder="Choose a name">

                <label>Parent A name</label>
                <input class="text-input"
                    name="parentA"
                    placeholder="Leave blank for later generation">

                <label>Parent B name</label>
                <input class="text-input"
                    name="parentB"
                    placeholder="Leave blank for later generation">

                <label>City</label>
                <input class="text-input"
                    name="city"
                    placeholder="Houston"
                    required>

                <label>Country</label>
                <input class="text-input"
                    name="country"
                    placeholder="United States"
                    required>

                <label>Simulation starting date</label>
                <input class="text-input"
                    type="date"
                    name="startDate"
                    value="${new Date().toISOString().split("T")[0]}"
                    required>

                <button class="primary-button" type="submit">
                    GENERATE FAMILY →
                </button>

            </form>

        </div>
    `;

    document.body.appendChild(modal);
}


// =========================================
// EVENT HANDLING
// =========================================

document.addEventListener("click", event => {

    const target = event.target;

    if (target.matches("[data-page]")) {
        navigate(target.dataset.page);
    }

    if (target.id === "create-button") {
        openCreationWindow();
    }

    if (target.id === "close-modal") {
        document.getElementById("creation-modal")?.remove();
    }

    if (target.id === "begin-pregnancy") {

        beginPregnancy(state.character);

        logMessage("success", "Pregnancy initiated.");

        commit();
        render();
    }

    if (target.id === "advance-day") {
        advanceDay(state.character);
        commit();
        render();
    }

    if (target.id === "advance-month") {
        advanceDays(state.character, 30);
        commit();
        render();
    }

    if (target.id === "pause-button") {
        togglePause(state.character);
        commit();
        render();
    }

    if (target.id === "save-character") {
        commit();
        logMessage("success", "Character saved.");
        render();
    }

    if (target.id === "export-character" && state.character) {
        exportCharacter(state.character);
        logMessage("success", "Character exported.");
    }

    if (target.classList.contains("modal-overlay")) {
        target.remove();
    }
});


// =========================================
// FORM SUBMISSION
// =========================================

document.addEventListener("submit", event => {

    if (event.target.id !== "creation-form") return;

    event.preventDefault();

    const form = new FormData(event.target);

    const character = createCharacter({
        name: form.get("name"),
        parentA: form.get("parentA"),
        parentB: form.get("parentB"),
        city: form.get("city"),
        country: form.get("country"),
        startDate: form.get("startDate")
    });

    setCharacter(character);

    addEvent(
        character,
        "creation",
        "Family simulation initialized",
        "The initial family structure and simulation environment have been created."
    );

    commit();

    logMessage("success", "New character created.");

    document.getElementById("creation-modal")?.remove();

    render();
});


// =========================================
// IMPORT CHARACTER
// =========================================

document.addEventListener("change", async event => {

    if (event.target.id !== "import-file") return;

    const file = event.target.files[0];

    if (!file) return;

    try {

        const content = await file.text();

        const character = importCharacter(content);

        setCharacter(character);

        logMessage("success", "Character imported.");

    } catch (error) {

        logMessage("error", "Import failed: " + error.message);

        alert("Unable to import this character file.");

    }
});


// =========================================
// MODE SWITCHING
// =========================================

document.querySelector(".mode-button")
    .addEventListener("click", () => {

        const current = modes.indexOf(state.mode);

        state.mode = modes[(current + 1) % modes.length];

        logMessage("info", "Interface mode changed to " + state.mode);

        render();
    });


// =========================================
// INITIALISATION
// =========================================

state.character = loadCharacter();

logMessage("success", "LIFE application initialised.");

if (state.character) {
    logMessage("success", "Saved character restored.");
}

render();


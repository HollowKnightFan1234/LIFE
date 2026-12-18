
/* =========================================
   LIFE SIMULATION ENGINE
   CHARACTER MANAGEMENT
   Version 0.2.0
========================================= */

const STORAGE_KEY = "LIFE_ACTIVE_CHARACTER";

function createID() {
    return "CHR-" + Math.random().toString(36)
        .substring(2, 11).toUpperCase();
}

function createParent(name, role) {
    return {
        id: createID(),
        name: name || "Unnamed Parent",
        role: role,
        age: Math.floor(Math.random() * 16) + 25,

        background: {
            origins: [],
            languages: [],
            location: null
        },

        personality: {},
        genetics: {},
        health: {},
        education: {},
        career: {},

        history: {
            generationMethod: "hybrid",
            generated: false,
            records: []
        }
    };
}

export function createCharacter(data) {

    const character = {
        id: createID(),

        version: "0.2.0",

        identity: {
            name: data.name || "Unnamed",
            birthDate: null,
            gender: null
        },

        simulation: {
            phase: "pre-conception",
            date: data.startDate,
            conceptionDate: null,
            estimatedBirthDate: null,
            gestationDay: 0,
            paused: false,
            elapsedDays: 0
        },

        location: {
            city: data.city,
            country: data.country
        },

        family: {
            parents: [
                createParent(data.parentA, "parent_a"),
                createParent(data.parentB, "parent_b")
            ],
            siblings: [],
            relatives: []
        },

        genetics: {
            inherited: [],
            predispositions: [],
            generatedTraits: [],
            records: []
        },

        personality: {},

        health: {
            conditions: [],
            history: [],
            disabilities: [],
            status: "Not yet generated"
        },

        education: {
            institutions: [],
            grades: [],
            qualifications: []
        },

        relationships: [],

        finances: {},

        traits: [],

        keywords: {
            initialCount: 0,
            active: [],
            historical: []
        },

        events: [],

        metadata: {
            createdAt: new Date().toISOString(),
            lastModified: new Date().toISOString(),
            generationSeed: Math.floor(Math.random() * 999999999)
        }
    };

    return character;
}

export function saveCharacter(character) {

    character.metadata.lastModified =
        new Date().toISOString();

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(character)
    );

    return true;
}

export function loadCharacter() {

    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return null;

    try {
        return JSON.parse(saved);
    } catch (error) {
        console.error("Character loading failed:", error);
        return null;
    }
}

export function deleteCharacter() {
    localStorage.removeItem(STORAGE_KEY);
}

export function exportCharacter(character) {

    const content = JSON.stringify(character, null, 2);

    const blob = new Blob(
        [content],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = character.id + ".life.json";

    link.click();

    URL.revokeObjectURL(url);
}

export function importCharacter(fileContent) {

    const character = JSON.parse(fileContent);

    if (
        !character.id ||
        !character.simulation ||
        !character.identity
    ) {
        throw new Error("Invalid LIFE character file.");
    }

    return character;
}


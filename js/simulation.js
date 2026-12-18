
/* =========================================
   LIFE SIMULATION ENGINE
   SIMULATION CORE
========================================= */

function addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result.toISOString().split("T")[0];
}

export function addEvent(character, type, title, description) {

    const event = {
        id: "EVT-" + Math.random().toString(36).slice(2, 10),
        type,
        title,
        description,
        date: character.simulation.date,
        createdAt: new Date().toISOString()
    };

    character.events.push(event);

    return event;
}

export function beginPregnancy(character) {

    if (character.simulation.phase !== "pre-conception") {
        throw new Error("Pregnancy cannot be started in this phase.");
    }

    character.simulation.phase = "pregnancy";

    character.simulation.conceptionDate =
        character.simulation.date;

    character.simulation.estimatedBirthDate =
        addDays(character.simulation.date, 280);

    character.simulation.gestationDay = 0;

    addEvent(
        character,
        "family",
        "Pregnancy begins",
        "A new pregnancy has begun in the simulated family."
    );

    return character;
}

export function advanceDay(character) {

    if (character.simulation.paused) {
        return character;
    }

    character.simulation.date =
        addDays(character.simulation.date, 1);

    character.simulation.elapsedDays++;

    if (character.simulation.phase === "pregnancy") {

        character.simulation.gestationDay++;

        if (character.simulation.gestationDay >= 280) {

            character.simulation.phase = "born";

            character.identity.birthDate =
                character.simulation.date;

            addEvent(
                character,
                "birth",
                "Birth",
                character.identity.name +
                " has been born."
            );
        }
    }

    return character;
}

export function advanceDays(character, days) {

    for (let i = 0; i < days; i++) {

        if (
            character.simulation.phase === "born" ||
            character.simulation.paused
        ) {
            break;
        }

        advanceDay(character);
    }

    return character;
}

export function togglePause(character) {

    character.simulation.paused =
        !character.simulation.paused;

    return character.simulation.paused;
}


// ============================================
// DETEKTIV-JAGD
// GAME.JS  (Spielseite der Teams)
// ============================================

const groupId = sessionStorage.getItem("detektivGroupId");
const teamNameFromSession = sessionStorage.getItem("detektivTeamName");

// Ohne Gruppe zurück zur Startseite
if (!groupId) {
    window.location.href = "index.html";
}


// ============================================
// ELEMENTE
// ============================================

const teamLabel = document.getElementById("teamLabel");

const adminMessageBox = document.getElementById("adminMessageBox");
const adminMessageText = document.getElementById("adminMessageText");

const waitingBox = document.getElementById("waitingBox");
const missionBox = document.getElementById("missionBox");
const finishedBox = document.getElementById("finishedBox");

const stationLabel = document.getElementById("stationLabel");
const missionTitle = document.getElementById("missionTitle");
const missionClue = document.getElementById("missionClue");
const missionTask = document.getElementById("missionTask");

const answerForm = document.getElementById("answerForm");
const answerInput = document.getElementById("answerInput");
const answerButton = document.getElementById("answerButton");
const resultBox = document.getElementById("resultBox");

const leaveLink = document.getElementById("leaveLink");


let DB = null;
let currentGroup = null;
let lastMissionKey = null;


// ============================================
// FIREBASE WARTEN
// ============================================

function waitForFirebase() {

    return new Promise(resolve => {

        const timer = setInterval(() => {

            if (window.DetektivDB && window.DetektivDB.database) {

                clearInterval(timer);
                resolve(window.DetektivDB);

            }

        }, 100);

    });

}


// ============================================
// GRUPPE LIVE BEOBACHTEN
// ============================================

async function start() {

    if (!groupId) {
        return;
    }

    DB = await waitForFirebase();

    teamLabel.textContent = "👥 " + (teamNameFromSession || "Team");

    const groupRef = DB.ref(DB.database, "groups/" + groupId);

    // Als online markieren (Zugang über Startseite ist schon erfolgt)
    DB.update(groupRef, {
        online: true,
        lastSeen: Date.now()
    }).catch(error => console.error(error));

    DB.onValue(
        groupRef,
        snapshot => {

            const data = snapshot.val();

            // Gruppe wurde vom Spielleiter gelöscht
            if (!data) {

                sessionStorage.removeItem("detektivGroupId");
                sessionStorage.removeItem("detektivTeamName");

                alert("Diese Gruppe existiert nicht mehr.");

                window.location.href = "index.html";

                return;
            }

            currentGroup = data;

            render(data);

        },
        error => {

            console.error("Firebase Fehler:", error);

            teamLabel.textContent =
                "🔴 Verbindung fehlgeschlagen: " +
                (error.message || error);

        }
    );

}


// ============================================
// ANZEIGE
// ============================================

function render(group) {

    if (group.teamName) {
        teamLabel.textContent = "👥 " + group.teamName;
    }


    // Nachricht vom Spielleiter

    if (group.adminMessage) {

        adminMessageText.textContent = group.adminMessage;
        adminMessageBox.classList.remove("hidden");

    } else {

        adminMessageBox.classList.add("hidden");

    }


    // Spiel beendet

    if (group.finished === true) {

        waitingBox.classList.add("hidden");
        missionBox.classList.add("hidden");
        finishedBox.classList.remove("hidden");

        return;
    }

    finishedBox.classList.add("hidden");


    // Noch keine Mission

    const mission = group.currentMission;

    if (!mission) {

        waitingBox.classList.remove("hidden");
        missionBox.classList.add("hidden");

        return;
    }


    // Mission anzeigen

    waitingBox.classList.add("hidden");
    missionBox.classList.remove("hidden");

    stationLabel.textContent = "📍 Station " + (mission.station || "?");
    missionTitle.textContent = mission.title || "";
    missionClue.textContent = mission.clue || "";
    missionTask.textContent = mission.task || "";


    // Neue Mission: Eingabefeld leeren

    const missionKey = String(mission.sentAt || mission.station || "");

    if (missionKey !== lastMissionKey) {

        lastMissionKey = missionKey;
        answerInput.value = "";

    }


    renderAnswer(group.answer);

}


function renderAnswer(answer) {

    // Der Spielleiter kann "answer/correct" setzen, auch wenn
    // noch kein Text da ist. Nur echte Antworten zählen.

    const hasAnswer = answer && typeof answer.text === "string" && answer.text !== "";

    resultBox.className = "result hidden";
    resultBox.textContent = "";

    if (!hasAnswer) {

        answerForm.classList.remove("hidden");
        answerButton.disabled = false;

        return;
    }


    if (answer.correct === true) {

        answerForm.classList.add("hidden");

        resultBox.className = "result success";
        resultBox.textContent =
            "✅ Richtig! Wartet auf den nächsten Hinweis.";

        return;
    }


    if (answer.correct === false) {

        // Nochmal versuchen erlauben

        answerForm.classList.remove("hidden");
        answerButton.disabled = false;

        resultBox.className = "result error";
        resultBox.textContent =
            "❌ Leider falsch. Versucht es noch einmal!";

        return;
    }


    // Antwort abgeschickt, noch nicht bewertet

    answerForm.classList.add("hidden");

    resultBox.className = "result pending";
    resultBox.textContent =
        "📨 Eure Lösung wurde abgeschickt: „" +
        answer.text +
        "“ – der Spielleiter prüft sie.";

}


// ============================================
// LÖSUNG ABSCHICKEN
// ============================================

async function submitAnswer() {

    if (!DB || !currentGroup || !currentGroup.currentMission) {
        return;
    }

    const text = answerInput.value.trim();

    if (!text) {

        resultBox.className = "result error";
        resultBox.textContent = "❌ Bitte eine Lösung eingeben.";

        return;
    }

    answerButton.disabled = true;

    // Automatisch prüfen, falls der Spielleiter eine Lösung hinterlegt hat.
    // Der Spielleiter kann im Admin-Bereich weiterhin per
    // "Richtig/Falsch" korrigieren.

    const solution = currentGroup.currentMission.solution;

    let correct = null;

    if (solution) {

        correct =
            normalize(text) === normalize(solution);

    }

    try {

        await DB.update(
            DB.ref(DB.database, "groups/" + groupId),
            {
                answer: {
                    text: text,
                    correct: correct,
                    sentAt: Date.now()
                },
                lastSeen: Date.now()
            }
        );

    } catch (error) {

        console.error(error);

        resultBox.className = "result error";
        resultBox.textContent =
            "❌ Senden fehlgeschlagen: " +
            (error.message || error);

        answerButton.disabled = false;

    }

}


function normalize(value) {

    return String(value)
        .trim()
        .toLowerCase()
        .replaceAll("ä", "ae")
        .replaceAll("ö", "oe")
        .replaceAll("ü", "ue")
        .replaceAll("ß", "ss")
        .replace(/\s+/g, "");

}


answerButton.addEventListener("click", submitAnswer);

answerInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        submitAnswer();
    }

});


// ============================================
// SPIEL VERLASSEN
// ============================================

leaveLink.addEventListener("click", () => {

    if (DB && groupId) {

        DB.update(
            DB.ref(DB.database, "groups/" + groupId),
            { online: false }
        ).catch(() => {});

    }

    sessionStorage.removeItem("detektivGroupId");
    sessionStorage.removeItem("detektivTeamName");

});


// ============================================
// START
// ============================================

start();

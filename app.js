<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Detektiv-Jagd</title>

    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }

        body {
            min-height: 100vh;
            font-family: Arial, Helvetica, sans-serif;
            background: radial-gradient(circle at top, #243b55 0%, #141e30 45%, #080d14 100%);
            color: white;
            display: flex;
            justify-content: center;
            align-items: flex-start;
            padding: 20px;
        }

        .container {
            width: 100%;
            max-width: 560px;
            background: rgba(255, 255, 255, 0.08);
            border: 1px solid rgba(255, 255, 255, 0.15);
            border-radius: 28px;
            padding: 30px 22px;
            text-align: center;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
        }

        .logo { font-size: 56px; margin-bottom: 6px; }
        h1 { font-size: 28px; margin-bottom: 6px; }
        .team { color: #93c5fd; font-size: 17px; margin-bottom: 20px; }

        .box {
            margin-top: 16px;
            padding: 16px;
            border-radius: 16px;
            background: rgba(0, 0, 0, 0.25);
            border: 1px solid rgba(255, 255, 255, 0.12);
            text-align: left;
            line-height: 1.5;
        }

        .box h2 { font-size: 20px; margin-bottom: 8px; }
        .box .label { color: #94a3b8; font-size: 13px; margin-bottom: 4px; }

        .admin-message {
            background: rgba(250, 204, 21, 0.12);
            border-color: rgba(250, 204, 21, 0.4);
            color: #fde68a;
        }

        .waiting { color: #cbd5e1; text-align: center; }

        .form { display: flex; flex-direction: column; gap: 12px; margin-top: 14px; }

        input {
            width: 100%;
            padding: 15px;
            border-radius: 14px;
            border: 1px solid rgba(255, 255, 255, 0.18);
            background: rgba(0, 0, 0, 0.25);
            color: white;
            font-size: 17px;
            outline: none;
        }

        input:focus {
            border-color: #60a5fa;
            box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.15);
        }

        button {
            width: 100%;
            padding: 15px;
            border: none;
            border-radius: 14px;
            background: linear-gradient(135deg, #2563eb, #7c3aed);
            color: white;
            font-size: 18px;
            font-weight: bold;
            cursor: pointer;
        }

        button:disabled { opacity: 0.6; cursor: not-allowed; }

        .result { margin-top: 14px; padding: 14px; border-radius: 12px; text-align: center; font-size: 16px; }
        .result.success { background: rgba(34, 197, 94, 0.15); border: 1px solid rgba(34, 197, 94, 0.35); color: #86efac; }
        .result.error { background: rgba(239, 68, 68, 0.15); border: 1px solid rgba(239, 68, 68, 0.35); color: #fca5a5; }
        .result.pending { background: rgba(96, 165, 250, 0.15); border: 1px solid rgba(96, 165, 250, 0.35); color: #bfdbfe; }

        .finished { text-align: center; font-size: 20px; }

        .hidden { display: none; }

        .leave { margin-top: 24px; }
        .leave a { color: #94a3b8; text-decoration: none; font-size: 13px; }
    </style>
</head>

<body data-game-page="true">

    <main class="container">

        <div class="logo">🕵️</div>
        <h1>Detektiv-Jagd</h1>
        <p class="team" id="teamLabel">Team wird geladen...</p>

        <div id="adminMessageBox" class="box admin-message hidden">
            <div class="label">📢 Nachricht vom Spielleiter</div>
            <div id="adminMessageText"></div>
        </div>

        <div id="waitingBox" class="box waiting">
            ⏳ Wartet auf den nächsten Hinweis vom Spielleiter...
        </div>

        <div id="missionBox" class="hidden">

            <div class="box">
                <div class="label" id="stationLabel"></div>
                <h2 id="missionTitle"></h2>
                <p id="missionClue"></p>
            </div>

            <div class="box">
                <div class="label">🎯 Aufgabe</div>
                <p id="missionTask"></p>
            </div>

            <div id="answerForm" class="form">
                <input
                    id="answerInput"
                    type="text"
                    placeholder="✏️ Eure Lösung"
                    autocomplete="off"
                >
                <button id="answerButton" type="button">📨 Lösung abschicken</button>
            </div>

            <div id="resultBox" class="result hidden"></div>

        </div>

        <div id="finishedBox" class="box finished hidden">
            🏆 Ihr habt die Detektiv-Jagd abgeschlossen. Super gemacht!
        </div>

        <div class="leave">
            <a href="index.html" id="leaveLink">🚪 Spiel verlassen</a>
        </div>

    </main>

    <script type="module" src="firebase.js"></script>
    <script type="module" src="game.js"></script>

</body>
</html>

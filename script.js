document.addEventListener("DOMContentLoaded", () => {
    const startScreen = document.getElementById("start-screen");
    const startButton = document.getElementById("start-button");
    const gameBoard = document.getElementById("game-board");
    const board = document.getElementById("board");
    const caseFilesContainer = document.getElementById("case-files-container");
    const modal = document.getElementById("modal");
    const closeModalButton = document.getElementById("close-modal");
    const evidenceCardsContainer = document.getElementById("evidence-cards-container");
    const conclusionSection = document.getElementById("conclusion-section");

    let solvedCases = [];
    let caseElements = {};

    startButton.addEventListener("click", initGame);
    closeModalButton.addEventListener("click", () => modal.classList.add("hidden"));

    function initGame() {
        startScreen.classList.add("hidden");
        gameBoard.classList.remove("hidden");
        setupGameBoard();
    }

    function setupGameBoard() {
        const casePositions = [
            { top: '15%', left: '15%' },
            { top: '30%', left: '65%' },
            { top: '60%', left: '25%' },
            { top: '75%', left: '70%' }
        ];

        gameData.forEach((caseItem, index) => {
            const caseFileEl = document.createElement("div");
            caseFileEl.id = caseItem.id;
            caseFileEl.className = "case-file";
            caseFileEl.innerHTML = `<span>${caseItem.title}</span>`;
            caseFileEl.style.top = casePositions[index].top;
            caseFileEl.style.left = casePositions[index].left;
            
            if (index > 0) {
                caseFileEl.style.opacity = "0.5";
                caseFileEl.style.pointerEvents = "none";
            }

            caseFileEl.addEventListener("click", () => openCaseModal(caseItem));
            board.appendChild(caseFileEl);
            caseElements[caseItem.id] = caseFileEl;
        });
    }

    function openCaseModal(caseData) {
        evidenceCardsContainer.innerHTML = "";
        conclusionSection.innerHTML = "";

        caseData.evidence.forEach(evidence => {
            const card = createEvidenceCard(evidence);
            evidenceCardsContainer.appendChild(card);
        });

        const conclusionButton = document.createElement("button");
        conclusionButton.textContent = "اكتب الاستنتاج";
        conclusionButton.onclick = () => showConclusion(caseData);
        conclusionSection.appendChild(conclusionButton);

        modal.classList.remove("hidden");
    }

    function createEvidenceCard(evidence) {
        const card = document.createElement("div");
        card.className = `card ${evidence.type}`;
        let contentHTML = `<div class="card-pin"></div><strong>${evidence.speaker || evidence.description}:</strong><br>`;
        
        if (evidence.type === 'image') {
            contentHTML += `<img src="${evidence.content}" alt="${evidence.description}">`;
        } else {
            contentHTML += `<p>${evidence.content}</p>`;
        }

        if(evidence.note) {
            contentHTML += `<p style="font-style: italic; font-size: 0.9em; color: #555;">${evidence.note}</p>`;
        }

        card.innerHTML = contentHTML;
        return card;
    }

    function showConclusion(caseData) {
        conclusionSection.innerHTML = 
            `<div class="conclusion-text">${caseData.conclusion}</div>
             <div class="comparison-text"><strong>مقارنة حضارية:</strong><br>${caseData.comparison.scholar} - ${caseData.comparison.text}</div>
             <button id="finish-case">أغلق القضية</button>`;
        
        document.getElementById("finish-case").onclick = () => {
            modal.classList.add("hidden");
            markCaseAsSolved(caseData);
        };
    }

    function markCaseAsSolved(caseData) {
        if (solvedCases.includes(caseData.id)) return;

        const caseEl = caseElements[caseData.id];
        caseEl.classList.add("solved");
        caseEl.style.opacity = "1";
        caseEl.style.pointerEvents = "none";

        const lastSolvedId = solvedCases.length > 0 ? solvedCases[solvedCases.length - 1] : null;
        solvedCases.push(caseData.id);

        if (lastSolvedId) {
            drawRedThread(caseElements[lastSolvedId], caseEl);
        }

        const currentIndex = gameData.findIndex(c => c.id === caseData.id);
        const nextCase = gameData[currentIndex + 1];
        if (nextCase) {
            const nextCaseEl = caseElements[nextCase.id];
            nextCaseEl.style.opacity = "1";
            nextCaseEl.style.pointerEvents = "auto";
        }
    }

    function drawRedThread(startEl, endEl) {
        let svg = document.querySelector("svg.line-connector");
        if (!svg) {
            svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.classList.add("line-connector");
            board.prepend(svg);
        }

        const startRect = startEl.getBoundingClientRect();
        const endRect = endEl.getBoundingClientRect();
        const boardRect = board.getBoundingClientRect();

        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", (startRect.left + startRect.width / 2) - boardRect.left);
        line.setAttribute("y1", (startRect.top + startRect.height / 2) - boardRect.top);
        line.setAttribute("x2", (endRect.left + endRect.width / 2) - boardRect.left);
        line.setAttribute("y2", (endRect.top + endRect.height / 2) - boardRect.top);
        line.setAttribute("stroke", "var(--red)");
        line.setAttribute("stroke-width", "3");
        line.setAttribute("stroke-dasharray", "5,5");
        svg.appendChild(line);
    }
});


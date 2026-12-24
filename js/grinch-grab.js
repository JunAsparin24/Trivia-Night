/* =========================================================
   grinch-grab.js — The GRINCH GRAB reveal.

   Each round hides GRINCH_GRABS_PER_ROUND steal tiles (game.js).
   When one is picked, board.js calls playGrinchGrabIntro() before
   opening the question:

     Stage 1: green flash and a big "GRINCH GRAB" title
     Stage 2: the team with the board found it (if nobody has the
              board yet, the host picks the team). The host picks
              which team they're stealing from and how much
              (up to everything that team has), then clicks
              REVEAL QUESTION

   Only the stealing team answers (no buzzing). If they get it
   right, they take that amount from the other team. If they get
   it wrong, they lose that amount themselves (scoreboard.js).
   ========================================================= */

const grinchOverlay = document.getElementById("grinch-grab");
const grinchForm = document.getElementById("grinch-form");
const grinchThiefStep = document.getElementById("grinch-thief-step");
const grinchThiefTeams = document.getElementById("grinch-thief-teams");
const grinchVictimPrompt = document.getElementById("grinch-victim-prompt");
const grinchVictimTeams = document.getElementById("grinch-victim-teams");
const grinchHint = document.getElementById("grinch-hint");
const grinchWagerStep = document.getElementById("grinch-wager-step");
const grinchAmount = document.getElementById("grinch-amount");
const grinchRevealButton = document.getElementById("grinch-reveal-button");

const GRINCH_INTRO_MS = 2200;
const GRINCH_FADE_MS = 400; // matches the fade-out in golden-boost.css

let grinchThiefId = null;
let grinchVictimId = null;
let grinchQuestion = null;

// Teams that can be stolen from: everyone except the thief who has
// points to take (not $0 or in the negatives). No one left = it plays
// as a regular question.
function getGrinchTargets(thiefId) {
  return getTeams().filter((team) => team.id !== thiefId && team.score > 0);
}

// The steal amount: whatever was typed (blank = the question's value),
// never more than the team being stolen from has
function getGrinchAmount() {
  const victim = getTeam(grinchVictimId);
  if (!victim) return 0;
  const typed = Math.round(Number(grinchAmount.value));
  const amount = grinchAmount.value !== "" && Number.isFinite(typed) && typed > 0 ? typed : grinchQuestion.value;
  return Math.min(amount, victim.score);
}

// board.js asks this before playing the reveal: false when the team with
// the board has nobody to steal from (skip straight to a regular question)
function canGrinchGrabHappen() {
  if (getTeams().length < 2) return false;
  const boardTeamId = getBoardTeamId();
  return boardTeamId ? getGrinchTargets(boardTeamId).length > 0 : true;
}

// Plays the reveal and waits for the host. Resolves with
// { teamId, fromTeamId, amount } when the host clicks REVEAL QUESTION
// (or null if the thief had nobody to steal from: a regular question).
function playGrinchGrabIntro(question) {
  return new Promise((resolve) => {
    grinchOverlay.classList.remove("is-playing", "is-leaving", "is-wagering");
    grinchForm.hidden = true;
    grinchOverlay.hidden = false;
    void grinchOverlay.offsetHeight; // restart the CSS animations
    grinchOverlay.classList.add("is-playing");

    playGrinchGrabSting(); // music.js

    setTimeout(() => showGrinchStep(question), prefersReducedMotion ? 600 : GRINCH_INTRO_MS);

    grinchForm.onsubmit = (event) => {
      event.preventDefault();
      if (!grinchThiefId) return;
      const hasTargets = getGrinchTargets(grinchThiefId).length > 0;
      if (hasTargets && !grinchVictimId) return;
      grinchForm.onsubmit = null;

      grinchOverlay.classList.add("is-leaving");
      resolve(hasTargets ? { teamId: grinchThiefId, fromTeamId: grinchVictimId, amount: getGrinchAmount() } : null);

      setTimeout(() => {
        grinchOverlay.hidden = true;
        grinchOverlay.classList.remove("is-playing", "is-leaving", "is-wagering");
      }, GRINCH_FADE_MS);
    };
  });
}

/* ---------- Stage 2: who's stealing from whom? ---------- */

function showGrinchStep(question) {
  grinchQuestion = question;
  grinchThiefId = null;
  grinchVictimId = null;
  grinchAmount.value = "";

  // The team with the board picked this tile, so they're the thief
  const boardTeam = getTeam(getBoardTeamId());
  grinchThiefStep.hidden = Boolean(boardTeam);
  if (!boardTeam) {
    renderGrinchTeamButtons(grinchThiefTeams, getTeams(), (teamId) => {
      grinchThiefId = teamId;
      if (grinchVictimId === teamId) grinchVictimId = null; // can't steal from yourself
      updateGrinchStep();
    });
  }
  grinchThiefId = boardTeam ? boardTeam.id : null;

  updateGrinchStep();
  grinchForm.hidden = false;
  grinchOverlay.classList.add("is-wagering");
  const firstButton = grinchForm.querySelector(".golden-wager__team");
  if (firstButton) firstButton.focus({ preventScroll: true });
}

function updateGrinchStep() {
  const thief = getTeam(grinchThiefId);
  const victim = getTeam(grinchVictimId);

  // Mark the chosen thief
  grinchThiefTeams.querySelectorAll(".golden-wager__team").forEach((button) => {
    button.setAttribute("aria-checked", String(button.dataset.teamId === grinchThiefId));
  });

  // Everyone except the thief can be stolen from, unless they're in the negatives
  const targets = getGrinchTargets(grinchThiefId);
  const noTargets = Boolean(thief) && targets.length === 0;
  grinchVictimPrompt.hidden = noTargets;
  grinchVictimTeams.hidden = noTargets;
  grinchVictimPrompt.textContent = thief ? `${thief.name}, steal from…` : "Steal from…";
  renderGrinchTeamButtons(grinchVictimTeams, targets, (teamId) => {
    grinchVictimId = teamId;
    updateGrinchStep();
    grinchAmount.focus({ preventScroll: true }); // next: how much to steal
    grinchAmount.select();
  }, true);
  grinchVictimTeams.querySelectorAll(".golden-wager__team").forEach((button) => {
    button.setAttribute("aria-checked", String(button.dataset.teamId === grinchVictimId));
  });

  // How much to steal: up to everything the other team has
  grinchWagerStep.hidden = !(thief && victim);
  if (victim) {
    grinchAmount.max = String(victim.score);
    grinchAmount.placeholder = String(Math.min(grinchQuestion.value, victim.score));
    if (Number(grinchAmount.value) > victim.score) grinchAmount.value = String(victim.score);
  }

  updateGrinchHint();
  grinchRevealButton.disabled = !(thief && (victim || noTargets));
  grinchRevealButton.textContent = noTargets ? "Play as a Regular Question" : "Reveal Question";
}

function updateGrinchHint() {
  const thief = getTeam(grinchThiefId);
  const victim = getTeam(grinchVictimId);
  const noTargets = Boolean(thief) && getGrinchTargets(grinchThiefId).length === 0;
  const amount = formatMoney(getGrinchAmount());

  grinchHint.textContent =
    !thief ? "Pick the team that found it" :
    noTargets ? "No other team has any points to steal, so this plays as a regular question. Everyone can buzz in." :
    !victim ? "Pick a team to steal from (teams with no points can't be picked)" :
    `Steal up to ${formatMoney(victim.score)}. Right answer: ${thief.name} takes ${amount} from ${victim.name}. Wrong answer: ${thief.name} loses ${amount}.`;
}

// Typing more than the other team has snaps back to their score
grinchAmount.addEventListener("input", () => {
  const victim = getTeam(grinchVictimId);
  if (victim && Number(grinchAmount.value) > victim.score) {
    grinchAmount.value = String(victim.score);
    grinchHint.classList.remove("is-capped");
    void grinchHint.offsetWidth; // restart the flash
    grinchHint.classList.add("is-capped");
  }
  updateGrinchHint();
});

function renderGrinchTeamButtons(container, teamList, onPick, showScores = false) {
  container.innerHTML = "";
  teamList.forEach((team) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "golden-wager__team";
    button.textContent = showScores ? `${team.name} · ${formatMoney(team.score)}` : team.name;
    button.style.setProperty("--team-color", team.color);
    button.setAttribute("role", "radio");
    button.setAttribute("aria-checked", "false");
    button.dataset.teamId = team.id;
    button.addEventListener("click", () => onPick(team.id));
    container.appendChild(button);
  });
}

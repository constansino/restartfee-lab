const form = document.querySelector("#restart-form");
const feeValue = document.querySelector("#feeValue");
const feeNote = document.querySelector("#feeNote");
const gateValue = document.querySelector("#gateValue");
const gateNote = document.querySelector("#gateNote");
const timelineValue = document.querySelector("#timelineValue");
const timelineNote = document.querySelector("#timelineNote");
const includeList = document.querySelector("#includeList");
const clauseList = document.querySelector("#clauseList");
const summaryOutput = document.querySelector("#summaryOutput");
const copyButton = document.querySelector("#copyButton");

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const renderList = (target, items) => {
  target.innerHTML = "";

  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    target.appendChild(li);
  });
};

const updateRestartFee = () => {
  const clientName = document.querySelector("#clientName").value.trim() || "the client";
  const stalledScope =
    document.querySelector("#stalledScope").value.trim() ||
    "their stalled project scope";
  const hours = Number(document.querySelector("#hours").value) || 1;
  const projectValue = Number(document.querySelector("#projectValue").value) || 0;
  const pauseLength = Number(document.querySelector("#pauseLength").value);
  const contextDrift = Number(document.querySelector("#contextDrift").value);
  const urgency = Number(document.querySelector("#urgency").value);
  const includeAudit = document.querySelector("#includeAudit").checked;
  const includeKickoff = document.querySelector("#includeKickoff").checked;
  const includeTimelineReset = document.querySelector("#includeTimelineReset").checked;

  const baseRate = Math.max(125, projectValue * 0.052);
  const auditFactor = includeAudit ? 1.1 : 1;
  const kickoffFactor = includeKickoff ? 1.08 : 1;
  const timelineFactor = includeTimelineReset ? 1.12 : 1;
  const subtotal =
    hours *
    baseRate *
    pauseLength *
    contextDrift *
    urgency *
    auditFactor *
    kickoffFactor *
    timelineFactor;

  const feeFloor = Math.max(700, projectValue * 0.18);
  const restartFee = Math.ceil(Math.max(subtotal, feeFloor) / 25) * 25;

  let restartGate = "Payment + fresh inputs";
  let restartGateDetail = "Restart only after payment, current assets, and one clear owner are back in place.";

  if (pauseLength >= 1.28 || contextDrift >= 1.24) {
    restartGate = "Payment + asset refresh + kickoff";
    restartGateDetail = "Long pauses with changed inputs need a reset before work can safely resume.";
  }

  let timelinePosture = "New delivery map";
  let timelinePostureDetail = "Restarting means recalculating sequencing instead of pretending the old timeline still holds.";

  if (includeTimelineReset) {
    timelinePosture = "Formal milestone reset";
    timelinePostureDetail = "Use the restart fee to reissue milestones, dates, and approval expectations.";
  } else if (urgency >= 1.3) {
    timelinePosture = "Rush restart lane";
    timelinePostureDetail = "Urgent restarts need a premium lane and explicit deprioritization of other work.";
  }

  const included = [
    `A paid restart fee of ${money(restartFee)} covering up to ${hours} re-entry hours.`,
    "A protected re-onboarding step so context loss and stale assumptions are not absorbed for free.",
    `A ${timelinePosture.toLowerCase()} that reopens the project on current terms instead of old promises.`,
  ];

  if (includeAudit) {
    included.push("One fresh audit of assets, scope, and dependencies before work resumes.");
  }

  if (includeKickoff) {
    included.push("One restart kickoff call to confirm priorities, blockers, and the new sequence.");
  }

  if (includeTimelineReset) {
    included.push("A revised delivery map with updated milestones and approval expectations.");
  }

  const clauses = [
    "The restart fee covers re-entry and recalibration, not new features or major scope additions.",
    "Work resumes only after payment clears and the client provides the current files, access, and approvals needed.",
    "Old timelines, estimates, and assumptions are void once the project has materially paused or drifted.",
  ];

  if (pauseLength >= 1.14) {
    clauses.push("Dormant time is billable because reserved context and sequencing have to be rebuilt before execution resumes.");
  }

  if (urgency >= 1.15) {
    clauses.push("Rush restart handling applies only after the restart gate is cleared and does not erase queue impacts.");
  }

  feeValue.textContent = money(restartFee);
  feeNote.textContent = `${hours} re-entry hours at a protected base rate of ${money(baseRate)} before dormancy and urgency multipliers.`;
  gateValue.textContent = restartGate;
  gateNote.textContent = restartGateDetail;
  timelineValue.textContent = timelinePosture;
  timelineNote.textContent = timelinePostureDetail;

  renderList(includeList, included);
  renderList(clauseList, clauses);

  summaryOutput.value =
    `Client: ${clientName}\n` +
    `Stalled scope: ${stalledScope}\n\n` +
    `Recommended restart fee: ${money(restartFee)}\n` +
    `Restart gate: ${restartGate}\n` +
    `Timeline posture: ${timelinePosture}\n\n` +
    `Included:\n- ${included.join("\n- ")}\n\n` +
    `Boundary clauses:\n- ${clauses.join("\n- ")}\n\n` +
    `Suggested client note:\n` +
    `I would reopen this as a paid restart rather than resuming on the old project assumptions. ` +
    `The restart fee would be ${money(restartFee)} and would cover re-entry, current-scope validation, and the updated delivery posture required to resume safely. ` +
    `Once approved, payment can be sent to 0xB3e9568A9cbB624403743340358c85CCce130893 and I will open the restart window immediately.`;
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateRestartFee();
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(summaryOutput.value);
    copyButton.textContent = "Copied";
  } catch (error) {
    copyButton.textContent = "Copy manually";
  }

  window.setTimeout(() => {
    copyButton.textContent = "Copy note";
  }, 1800);
});

updateRestartFee();

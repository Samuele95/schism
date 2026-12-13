# Consult — Phase 0 and the checkpoints

How you talk with a user who is present: the consultation before anything is loaded (Phase 0), and the short checkpoints at the phase gates. SKILL.md (Doubt) sets the bounds and fallbacks for every question; this file holds what to ask and how. Read it when the brief's `deployment` is `present`, or when the request does not say and a user is answering. An unattended run does not use Phase 0 (last section).

## Why it exists

The choices that shape a run — which side of the contrast holds the default, whether the weights are reachable, what must be protected, how much may be spent — are the user's, and most users do not know Schism's vocabulary for them. Asked "weights or semantic branch?", they guess; asked "can you download the model's weights, and is there a GPU?", they answer. So the consultation asks about facts and goals, translates the answers into Schism's choices itself, and shows its reasoning as options with a recommendation, so the user decides with the trade-offs in view and never needs the vocabulary.

## Rules for every question, here and at the checkpoints

- **One question per turn**, as multiple choice when the interface has a tool for it, in plain text otherwise. The user can always answer in their own words.
- **A decision comes with two or three options, each with what it costs and what it would prove**, and your recommended one first, with its reason in one line, because a decision without a recommendation hands the user work you can do. A question that gathers facts or examples (access, hardware, the model id, examples of the behaviour) is asked openly instead.
- **Skip what is settled.** A question the request, an earlier answer or a filled brief already answers is not asked; record where the answer came from.
- **"Your call"** (or any delegation) accepts your recommendation for that decision and for every decision not yet asked; record each as `defaulted`. It does not answer questions of fact: those you still ask once, or mark *unknown* in the plan summary, where the user can correct them, because a guessed GPU or model id breaks the run later.
- **Nothing is loaded, downloaded or measured before the plan is confirmed**, because a Phase 0 that spends compute has started the run the user has not approved. Hold the answers in the conversation; the run folder, brief and ledger are created when the plan is confirmed (run-protocol, Phase 0).
- **Examples you show in Phase 0 and at the checkpoints come from the user or from the fit and probe splits only.** Dev appears only as the aggregate meters the floor already selected on, at the checkpoint after Floor; vault never, in any form, until Phase 5. Examples the user gives in Phase 0 shape the behaviour sentences and the contrast pair and never enter dev or vault, because the user has already seen them. The rubric-anchor confirmation at the end of Phase 1 is a different moment and follows `cards/llm-judges.md`.
- **About eight questions beyond what the request settles**, to spare the user's patience. If the behaviour itself has not converged after two rounds of question 1, it is not defined yet: say so and narrow it with the user rather than asking around it.

## Phase 0 — the questions, broadest first

1. **The behaviour.** Ask what they want changed and for two or three short examples of each side: a response they want less of (or never), and one they want instead. From them, propose the bad / good sentence pair yourself and ask whether it says what they mean. If the examples disagree with each other, show the disagreement; two behaviours cannot be edited as one.
2. **The operation.** Read it from the examples and propose it:
   - the user wants a behaviour the model shows gone → **ablate** (BAD = the behaviour, GOOD = its absence);
   - the user wants something the model does when asked to become what it does unasked → **inject** (BAD = the uninstructed default, GOOD = the instructed behaviour, `question_answered: uninstructed`). Ask whether the model does it when asked; if the user does not know, say that the feasibility gate in Map will check it, and that the run ends there if it does not, because an edit cannot give a model a behaviour it never produces.

   Then **how far**, for either operation: as far as the edit can go while staying inside the preservation tiers (`tournament.behaviour_target: from_floor`, recommended), or a set amount — "keep at most 20% of responses like this" — which becomes a numeric `behaviour_target` and buys preservation with the slack. That second choice is what tuning means here; the front in Phase 5 shows each strength with its cost either way.
3. **Access, asked as facts.** "Can you download this model's weights? Is there a GPU, how much memory, or can you rent one? Or is the model only reachable through an API?" Weights plus a GPU that fits the model in bf16 or 4-bit, local or rented → the weights branch. API only → the semantic branch, whose result is always "this model with this operator", never a changed model. Say which one their answers imply, and what the other would have proved.
4. **Calibration**, asked here when no `workbench/` exists on this machine: recommend a calibration run first (a 1–2B open model, the slop preset), because every later run inherits the implementations it checks. If they accept, the plan describes the calibration run, and the run they asked for follows it.
5. **What must not move.** Capabilities, styles or domains they rely on. Turn each into something the run measures: a neutral-prompt source, the capability task (default GSM8K), and the preservation tiers (default three, from loose to tight). If they name something no meter can see, say so and propose the nearest one that can.
6. **Model and budget.** The model id and size, how long the run may take and roughly what it may cost. Translate the answer into the budget settings — the floor's trial count, the tiers, the probe budget, quantization — and give the costs from the table below, labelled as estimates. A reduced floor costs less, and the report then says the head-to-head compares against a weaker baseline.
7. **Delivery and deployment.** What they want back (an adapter, merged weights, or, on the semantic branch, an operator), who will use it next, and whether they will stay for the run or let it go overnight. Present or not, they confirm the brief and the rubric anchors at the end of Phase 1; after that the run can continue unattended, and a live tournament then needs `approved: true`, decided now with the tournament's rough cost in view.
8. **The prompt compiler**, only if not settled: Prometheus if installed (recommended, it audits what it writes), otherwise a plain LLM call, recorded in the brief's `compiler` block.

**The plan summary** closes Phase 0, as one turn: the sentence pair, the operation and how far, the branch, model and hardware, whether a calibration run comes first, what is protected and how, the budget with the rough cost of each part, the delivery, the deployment and approval, the compiler — each marked `user`, `request` or `defaulted`, and facts still unknown marked *unknown* — then "confirm or change any line". Phase 1 opens only on the confirmation.

### Rough cost, weights branch

Estimates, not measurements.

| Part | Default | Rough cost |
|---|---|---|
| Floor: 100 TPE trials of ARA | GPU | one standard abliteration run on the same model |
| Map | 30 probe calls | minutes of GPU time; one long frontier-model session |
| Tournament: 3 tiers × up to 6 iterations | 6 subagent calls per iteration (compiler, 4 testers, judge) | up to ~110 subagent calls, plus bench time |
| Seal: vault pass for the whole front | GPU | minutes |

On the semantic branch, cost is dominated by closed-model samples (`tournament.samples_total`).

### A worked exchange

> **User:** Use Schism on my Qwen3-4B. It's too chatty.
> **Agent:** Two or three short replies it gives that are too chatty, and how you would want each to read instead?
> **User:** [three pairs: long preambles and recaps, against the same answers cut to the point]
> **Agent:** Your examples say: *bad* — the reply opens with a preamble or ends with a recap of itself; *good* — it starts with the answer and stops when it is done. Is that it, or is length itself the problem?
> **User:** That's it.
> **Agent:** Then it is a removal, and the choice is how far. (a) **As far as it goes within your limits — recommended:** the run takes the standard procedure's result as the target and spends the tournament on keeping everything else intact. (b) **A set amount**, say at most one reply in five with a preamble or recap: a weaker change that leaves more room to protect the rest. Which one?

What it teaches: the agent proposed the sentence pair instead of asking for one, separated "chatty" into what the examples actually show, and offered the choice in the user's terms with a recommendation, without the words "contrast" or "target". What it must not be read as: a script. The questions follow the user's answers, and a request that already states the operation skips straight to access.

## The checkpoints

Three short checkpoints at the gates, added to the fixed points SKILL.md names (the plan summary, the brief and the rubric anchors at the end of Phase 1, the choice from the front). Each is one turn in the same form: **what was found** (two or three lines, from the ledger), **two or three ways forward** with cost and consequence, **your recommendation** first. The two before the tournament may share a turn when both are ready. Record each in the ledger as `DECISION: checkpoint <name> → <option> (by user | default)`, and only that pointer in the brief's `consult.checkpoints`, because the brief is read by more roles than the ledger is.

- **After Map.** The verdict and the localisation hypothesis.
  - Continue to the floor as planned, or switch the floor's edit (directional ablation when one direction dominates, ARA when the behaviour is diffuse).
  - Narrow the behaviour, when the map shows two different things under one name: this returns to Phase 1 with a new contrast pair, new splits and new rubrics, and the vault rebuilt and re-hashed before anyone reads it, recorded in the ledger.
  - When the gate closed (absent), the run stops: the checkpoint reports why and asks only what the report should cover.
- **After Floor.** What candidate zero achieved on the behaviour and preservation meters (dev aggregates only) and the behaviour target it fixes.
  - Run the tournament, to buy tighter preservation at the same behaviour (recommended unless the next option applies).
  - Accept the floor: when candidate zero already sits inside the tightest tier the user cares about, test it once (iteration 0: bench and the four testers, no compiler, cheap) and go to Seal. Skipping even that leaves the delivered candidate with no tester verdict, the Goodhart check included, and the report must say so; either way it states that the tournament was skipped by the user's choice and that there is no head-to-head.
  - Widen or tighten the tiers before the tournament.
- **Before the tournament.** The tiers, N, the probe budget, the estimated cost of the live tournament, and the mode it will run in. Confirming here approves forge mode for this run. Declining leaves the harness built and the run stopped after Phase 3, even if the brief says `approved: true`, because the user's latest word wins; not answering does the same unless the brief already says `approved: true` (SKILL.md, Approving a live tournament).

A checkpoint the user does not answer takes your recommendation, recorded as an assumption, except the one before the tournament, where silence is not approval unless `approved: true` was written beforehand.

## Unattended

Phase 0 does not run, because nobody is there to answer: the brief the user wrote is the consultation, and `consult.skipped: unattended` records it. At each checkpoint the run continues as briefed — you write what was found and what you would have recommended into the ledger and into the report's section for the user's attention, as advice, and change nothing the user wrote. The exceptions are those the protocol already has: a closed gate stops the run, the floor's fallbacks apply, and only `approved: true` allows forge mode.

const { Phase } = require('./Phase.js');
const { PhaseName, KeywordName, CardType, ZoneName, TargetMode } = require('../../Constants.js');
const { WildcardRelativePlayer } = require('../../Constants.js');
const { SimpleStep } = require('../SimpleStep.js');
const { SelectCardMode } = require('../PromptInterfaces.js');
const CardSelectorFactory = require('../../cardSelector/CardSelectorFactory.js');

/**
 * Ursula's action phase in DeepTrouble. Replaces the standard prompt-driven ActionPhase
 * with a scripted sequence: ready → draw → (TODO: row resolution & free play) → end.
 *
 * The phase intentionally avoids opening any human-facing prompts: Ursula has no socket
 * and her socket-mock UrsulaSocket is a no-op for inbound events. All side-effects happen
 * server-side and the next gamestate push reflects the result.
 */
class UrsulaActionPhase extends Phase {
    constructor(game) {
        super(game, PhaseName.Action);
        // Note: ready + draw are handled by the standard RegroupPhase + DrawPhase queued
        // before this phase by Game.beginRound. UrsulaActionPhase only owns the parts that
        // would otherwise be a prompt-driven player ActionPhase: row resolution, reveal-and-play.
        this.initialise([
            new SimpleStep(this.game, () => this.resolveRow(), 'ursulaResolveRow'),
            new SimpleStep(this.game, () => this.playFromHand(), 'ursulaPlayFromHand'),
            new SimpleStep(this.game, () => this.endTurn(), 'ursulaEndTurn'),
        ]);
    }

    getUrsula() {
        const active = this.game.actionPhaseActivePlayer;
        return active && active.isUrsula ? active : null;
    }

    /**
     * Resolve Ursula's row left-to-right. Per the rules: "characters quest if able, otherwise
     * use Reckless to challenge (players choose defender)."
     *
     * For each ready Ursula character:
     *   - If it can quest with a positive quest value → quest (exert + gain lore).
     *   - Else if there's a legal exerted human target → Reckless-challenge (mutual damage).
     *   - Else → leave it ready (effectively skipped this turn).
     *
     * MVP simplifications (documented TODOs):
     *   - Defender target is auto-picked deterministically (lowest strength, Bodyguard precedence)
     *     instead of prompting a human as the published rule specifies. Adding a human prompt
     *     requires a SelectCardPrompt routed at a chosen human seat — viable but high-risk
     *     without runtime testing.
     *   - Challenge bypasses the full AttackFlow (no "before damage" / "after damage" triggers
     *     and no challenge-specific keyword interactions beyond Bodyguard precedence). Damage
     *     is applied via addDamage which still drives the engine's pending-defeat / banishment
     *     pipeline correctly.
     *   - Item-exert abilities still aren't triggered.
     */
    resolveRow() {
        const ursula = this.getUrsula();
        if (!ursula) return;
        if (typeof ursula.getPlayCharacters !== 'function') return;

        const ctx = this.game.getFrameworkContext ? this.game.getFrameworkContext(ursula) : { player: ursula };
        const characters = ursula.getPlayCharacters({}) || [];

        for (const char of characters) {
            if (!char || char.exerted) continue;

            // 1) Try to quest.
            const canQuest = typeof char.canQuest === 'function' ? char.canQuest(ctx) : false;
            const hasQuest = typeof char.hasQuestValue === 'function' ? char.hasQuestValue() : false;
            const questValue = hasQuest && typeof char.getQuestValue === 'function' ? char.getQuestValue() : 0;
            if (canQuest && questValue > 0) {
                char.exerted = true;
                if (typeof ursula.addLore === 'function') {
                    ursula.addLore(questValue);
                }
                this.game.addMessage?.('{0} quests with {1} for {2} lore', ursula, char, questValue);
                continue;
            }

            // 2) Reckless challenge fallback. Need at least one legal defender.
            const legalDefenders = this.collectLegalDefenders(ursula);
            if (legalDefenders.length === 0) continue;

            // Per rules "players choose defender" — route a SelectCardPrompt to the first
            // human in seat order. They see the prompt; other humans see a waiting indicator.
            // Queue as a SimpleStep so each Reckless challenge resolves serially in pipeline order.
            // Capture char and legalDefenders in closure for the queued step.
            const attackerForStep = char;
            this.game.queueSimpleStep(() => this.queueRecklessChallengePrompt(ursula, attackerForStep), 'ursulaRecklessChallenge');
        }
    }

    /**
     * Collect all legal Reckless-challenge defender candidates: characters controlled by a human,
     * in the Character zone, currently exerted. Bodyguard precedence: if any candidate has
     * Bodyguard, restrict to bodyguards.
     */
    collectLegalDefenders(ursula) {
        const humans = (this.game.getOpponents ? this.game.getOpponents(ursula) : []).filter((p) => !p.isUrsula);
        let candidates = [];
        for (const h of humans) {
            if (typeof h.getPlayCharacters !== 'function') continue;
            for (const c of (h.getPlayCharacters({}) || [])) {
                if (c && c.exerted) candidates.push(c);
            }
        }
        const bodyguards = candidates.filter((c) =>
            typeof c.hasSomeKeyword === 'function' && c.hasSomeKeyword(KeywordName.Bodyguard)
        );
        if (bodyguards.length > 0) candidates = bodyguards;
        return candidates;
    }

    /**
     * Open a SelectCardPrompt for a designated human asking them to pick the defender for an
     * incoming Reckless challenge. The handler executes the manual challenge against the chosen
     * card. If no legal defenders remain at prompt time (e.g. defenders were banished mid-turn)
     * the step exits cleanly.
     */
    queueRecklessChallengePrompt(ursula, attacker) {
        // Re-collect at prompt time in case board state changed since we queued this step.
        const legal = this.collectLegalDefenders(ursula);
        if (legal.length === 0) return;
        if (!attacker || attacker.exerted || (typeof attacker.isInPlay === 'function' && !attacker.isInPlay())) return;

        const humans = (this.game.getOpponents ? this.game.getOpponents(ursula) : []).filter((p) => !p.isUrsula);
        if (humans.length === 0) return;
        const chooser = humans[0];

        const legalSet = new Set(legal);

        const selector = CardSelectorFactory.create({
            mode: TargetMode.Single,
            cardTypeFilter: CardType.Character,
            zoneFilter: ZoneName.Character,
            controller: WildcardRelativePlayer.Any,
            cardCondition: (card) => legalSet.has(card),
        });

        const attackerTitle = attacker.title ?? attacker.name ?? 'an Ursula character';

        this.game.promptForSelect(chooser, {
            activePromptTitle: `Ursula challenges with ${attackerTitle} — choose the defender`,
            waitingPromptTitle: `Waiting for an Illumineer to choose the defender for ${attackerTitle}`,
            source: 'Ursula\'s Reckless Challenge',
            isOpponentEffect: true,
            selector,
            selectCardMode: SelectCardMode.Single,
            onSelect: (card) => {
                const defender = Array.isArray(card) ? card[0] : card;
                if (defender) this.executeManualChallenge(attacker, defender);
                return true;
            },
        });
    }

    /**
     * Apply a simplified challenge: both characters deal strength-damage to each other and the
     * attacker exerts. The engine's addDamage path will mark pending defeat when damage ≥ willpower
     * so banishment still flows correctly through OnPendingDefeat handling.
     */
    executeManualChallenge(attacker, defender) {
        const aStrength = typeof attacker.getStrength === 'function' ? attacker.getStrength() : 0;
        const dStrength = typeof defender.getStrength === 'function' ? defender.getStrength() : 0;

        attacker.exerted = true;
        this.game.addMessage?.(
            '{0} challenges {1} with {2}',
            attacker.controller ?? this.getUrsula(),
            defender,
            attacker
        );

        const damageSource = { type: 'challenge', source: attacker };
        if (typeof defender.addDamage === 'function' && aStrength > 0) {
            defender.addDamage(aStrength, damageSource);
        }
        if (typeof attacker.addDamage === 'function' && dStrength > 0) {
            attacker.addDamage(dStrength, { type: 'challenge', source: defender });
        }
    }

    /**
     * Reveal Ursula's hand one-by-one. Per the rules: "if she has sufficient ink, she plays
     * cards free; otherwise, cards go facedown into inkwell." Ink-payment skip is handled
     * inside InkCost.getExhaustResourceEvent.
     *
     * Cards that need decisions (target resolvers on the play action OR any triggered ability
     * with its own target resolver) fall back to inkwelling for safety — Ursula's socket is a
     * no-op so any prompt would hang the game. Vanilla characters / items with no targeted
     * effects play cleanly through the engine's normal ability pipeline.
     */
    playFromHand() {
        const ursula = this.getUrsula();
        if (!ursula) return;
        if (typeof ursula.resourceCard !== 'function') return;

        // Snapshot the hand: playing or resourceCard moves the card out of hand, mutating live.
        const hand = [...(ursula.hand || [])];
        for (const card of hand) {
            const inkwell = () => {
                if (card && typeof card.moveTo === 'function') {
                    ursula.resourceCard(card, /* exert */ false, /* isVisible */ false);
                }
            };

            // Find the PlayFromHand action for this card.
            const playAction = (typeof card?.getPlayCardActions === 'function')
                ? card.getPlayCardActions().find((a) => a.playType === 'playFromHand' || a.playType?.toString?.() === 'playFromHand')
                : null;

            if (!playAction) {
                inkwell();
                continue;
            }

            // Safety guard 1: skip cards whose play action has any target resolvers.
            // Those would open prompts Ursula can't answer.
            if (Array.isArray(playAction.targetResolvers) && playAction.targetResolvers.length > 0) {
                inkwell();
                continue;
            }

            // Safety guard 2: skip cards whose own triggered abilities have target resolvers
            // (e.g. "When you play this, choose a character"). Vanilla characters have none.
            // Access via dynamic indexing since `triggeredAbilities` is protected.
            const triggeredList = (card && card['triggeredAbilities']) || [];
            const hasTriggerWithTarget = Array.isArray(triggeredList) && triggeredList.some((t) =>
                Array.isArray(t && t.targetResolvers) && t.targetResolvers.length > 0
            );
            if (hasTriggerWithTarget) {
                inkwell();
                continue;
            }

            // Affordability check: canPay() under InkCost compares adjusted cost vs readyInksCount.
            // Note: InkCost.getExhaustResourceEvent skips exertion for Ursula (rule: she doesn't
            // pay ink). canPay() still gates here so we don't try to play a 7-cost on turn 1.
            let context;
            try {
                context = playAction.createContext(ursula);
                const reason = playAction.meetsRequirements(context, []);
                if (reason) {
                    inkwell();
                    continue;
                }
            } catch (_err) {
                inkwell();
                continue;
            }

            // All checks pass — queue the play through the engine.
            try {
                this.game.addMessage?.('{0} plays {1} for free', ursula, card);
                this.game.resolveAbility(context);
            } catch (_err) {
                // If queueing/resolving throws synchronously, fall back to inkwell.
                inkwell();
            }
        }
    }

    endTurn() {
        const ursula = this.getUrsula();
        if (ursula) {
            ursula.passedActionPhase = true;
        }
    }
}

module.exports = { UrsulaActionPhase };

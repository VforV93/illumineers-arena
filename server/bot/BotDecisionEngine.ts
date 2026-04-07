import type Game from '../game/core/Game';
import type { Player } from '../game/core/Player';
import type { Card } from '../game/core/card/Card';
import { CardActionType, ZoneName } from '../game/core/Constants';
import { logger } from '../logger';

export type BotDecision =
    | { type: 'menuButton'; arg: string | number; uuid: string; method?: string }
    | { type: 'cardClicked'; cardUuid: string }
    | { type: 'directAction'; sourceCardUuid: string; actionType: string; targetCardUuids?: string[] }
    | { type: 'statefulPromptResults'; results: any; uuid: string }
    | { type: 'none' };

interface PromptState {
    menuTitle: string;
    promptTitle: string;
    promptUuid: string;
    promptType: string;
    buttons: Array<{ text: string; arg: string; command?: string; disabled?: boolean; method?: string }>;
    selectCardMode: string | null;
    displayCards: Array<{ cardUuid: string; selectionState: string; internalName?: string }>;
    dropdownListOptions: string[];
    perCardButtons: Array<{ text: string; arg: string; command?: string; disabled?: boolean }>;
    distributeAmongTargets: any;
    selectOrder: boolean;
}

export class BotDecisionEngine {
    private hasInkedThisTurn = false;

    public resetTurnState(): void {
        this.hasInkedThisTurn = false;
    }

    public decide(game: Game, player: Player, prompt: PromptState): BotDecision {
        try {
            // Skip if this is a waiting prompt
            if (this.isWaitingPrompt(prompt)) {
                return { type: 'none' };
            }

            // Handle by prompt type
            switch (prompt.promptType) {
                case 'actionWindow':
                    return this.handleActionWindow(game, player, prompt);
                case 'displayCards':
                    return this.handleDisplayCards(game, player, prompt);
                case 'orderCards':
                    return this.handleOrderCards(prompt);
                case 'distributeAmongTargets':
                    return this.handleDistributeAmongTargets(player, prompt);
                default:
                    break;
            }

            // Handle per-card button prompts (e.g., "Put on top" / "Put on bottom")
            if (prompt.perCardButtons?.length > 0) {
                return this.handlePerCardButtons(prompt);
            }

            // Handle dropdown list prompts
            if (prompt.dropdownListOptions?.length > 0) {
                return this.handleDropdownList(prompt);
            }

            // Handle button prompts (menus, choices, etc.)
            if (prompt.buttons?.length > 0) {
                return this.handleButtonPrompt(game, player, prompt);
            }

            // Handle card selection prompts (selectableCards)
            if (prompt.selectCardMode) {
                return this.handleCardSelection(game, player, prompt);
            }

            return { type: 'none' };
        } catch (err) {
            logger.error('BotDecisionEngine: error making decision', { error: err?.message });
            // Fallback: try to click any enabled button
            return this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
        }
    }

    private isWaitingPrompt(prompt: PromptState): boolean {
        if (!prompt || !prompt.promptUuid) return true;
        const title = (prompt.menuTitle || '').toLowerCase();
        return title.startsWith('waiting for opponent') || title === '';
    }

    // =====================================================================
    // ACTION WINDOW — the core gameplay loop
    // =====================================================================

    private handleActionWindow(game: Game, player: Player, prompt: PromptState): BotDecision {
        const selectableCards = player.promptState.selectableCards;

        // Check whether Pass is currently disabled (Reckless or MustQuest obligation)
        const passButton = prompt.buttons?.find((b) => b.text === 'Pass');
        const passDisabled = passButton?.disabled === true;

        // Determine if we've already inked this turn by inspecting the inkwell zone
        const alreadyInked = player.inkwellZone?.cards?.some((c) => (c as any).inkedThisTurnVisible);
        if (!alreadyInked && !this.hasInkedThisTurn) {
            const inkDecision = this.tryInkCard(player, selectableCards);
            if (inkDecision) {
                this.hasInkedThisTurn = true;
                return inkDecision;
            }
        }

        // 2. Play cards from hand
        const playDecision = this.tryPlayCard(game, player, selectableCards);
        if (playDecision) return playDecision;

        // 3. Challenge opponent's exerted characters (normal favorable trades)
        const challengeDecision = this.tryChallengeOpponent(game, player, selectableCards);
        if (challengeDecision) return challengeDecision;

        // 4. Quest with ready characters
        const questDecision = this.tryQuest(game, player, selectableCards, prompt);
        if (questDecision) return questDecision;

        // 5. Use other abilities
        const abilityDecision = this.tryUseAbility(player, selectableCards);
        if (abilityDecision) return abilityDecision;

        // 6. Forced actions when Pass is disabled (Reckless must challenge, MustQuest must quest)
        if (passDisabled) {
            // Force any challenge (ignore trade quality — Reckless requires it)
            const forcedChallenge = this.forceChallengeAny(game, player, selectableCards);
            if (forcedChallenge) return forcedChallenge;

            // Force any quest (MustQuest obligation)
            const forcedQuest = this.forceQuestAny(player, selectableCards);
            if (forcedQuest) return forcedQuest;
        }

        // 7. Pass
        this.hasInkedThisTurn = false;
        return this.clickButton(prompt, 'Pass') ?? this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
    }

    /** Challenge with ANY card that has legal targets, ignoring trade math (for Reckless obligation). */
    private forceChallengeAny(game: Game, player: Player, selectableCards: Card[]): BotDecision | null {
        const myCharacters = selectableCards.filter((c) => c.zoneName === ZoneName.Character && c.controller === player);
        for (const card of myCharacters) {
            const actions = card.getActions();
            const hasChallenge = actions.some(
                (a) => a.getActionType() === CardActionType.Challenge && a.meetsRequirements(a.createContext(player)) === ''
            );
            if (!hasChallenge) continue;
            const targets = player.getLegalChallengeTargetsForCard(card.uuid);
            if (targets && targets.length > 0) {
                return {
                    type: 'directAction',
                    sourceCardUuid: card.uuid,
                    actionType: CardActionType.Challenge,
                    targetCardUuids: [targets[0]],
                };
            }
        }
        return null;
    }

    /** Quest with any character that has a legal quest action (for MustQuest obligation). */
    private forceQuestAny(player: Player, selectableCards: Card[]): BotDecision | null {
        for (const card of selectableCards) {
            if (card.zoneName !== ZoneName.Character || card.controller !== player) continue;
            const actions = card.getActions();
            const hasQuest = actions.some((a) => a.isQuestAction() && a.meetsRequirements(a.createContext(player)) === '');
            if (hasQuest) {
                return { type: 'directAction', sourceCardUuid: card.uuid, actionType: CardActionType.Quest };
            }
        }
        return null;
    }

    private tryInkCard(player: Player, selectableCards: Card[]): BotDecision | null {
        const handCards = selectableCards.filter((card) => card.zoneName === ZoneName.Hand);
        const inkableCards = handCards.filter((card) => {
            const actions = card.getActions();
            return actions.some((a) => a.getActionType() === CardActionType.Ink && a.meetsRequirements(a.createContext(player)) === '');
        });

        if (inkableCards.length === 0) return null;

        // Don't ink if hand is too small (2 or fewer) unless we have plenty of cards
        if (player.handZone.cards.length <= 2) return null;

        // Score cards for inking: prefer high cost cards we can't play soon, low quest value, duplicates
        const scored = inkableCards.map((card) => {
            let score = 0;
            const cost = (card as any).printedCost ?? 0;
            const inkCount = player.readyInksCount + player.exertedInkCount;

            // Prefer to ink cards that are too expensive to play in the next 2 turns
            if (cost > inkCount + 2) score += 3;

            // Prefer lower quest value characters (less useful for questing)
            const questValue = (card as any).questValue ?? 0;
            score += Math.max(0, 3 - questValue);

            // Prefer duplicates in hand
            const handDuplicates = player.handZone.cards.filter((c) => c.title === card.title).length;
            if (handDuplicates > 1) score += 2;

            // Slightly prefer higher cost cards early game
            if (inkCount < 3) score += Math.min(cost, 3);

            return { card, score };
        });

        scored.sort((a, b) => b.score - a.score);
        return { type: 'directAction', sourceCardUuid: scored[0].card.uuid, actionType: CardActionType.Ink };
    }

    private tryPlayCard(game: Game, player: Player, selectableCards: Card[]): BotDecision | null {
        const handCards = selectableCards.filter((card) => card.zoneName === ZoneName.Hand);
        const playableCards: Array<{ card: Card; actionType: CardActionType; targetUuid?: string; score: number }> = [];

        for (const card of handCards) {
            const actions = card.getActions();
            for (const action of actions) {
                const actionType = action.getActionType();
                if (action.meetsRequirements(action.createContext(player)) !== '') continue;

                if (actionType === CardActionType.Play || actionType === CardActionType.PlayWithSing || actionType === CardActionType.PlayWithSingTogether) {
                    let score = 0;
                    const cost = (card as any).printedCost ?? 0;
                    if (actionType === CardActionType.PlayWithSing || actionType === CardActionType.PlayWithSingTogether) score += 8;
                    if (card.isCharacter()) score += 3;
                    score += Math.max(0, 6 - cost);
                    score += (card as any).questValue ?? 0;
                    playableCards.push({ card, actionType, score });
                } else if (actionType === CardActionType.PlayWithShift) {
                    const shiftTargets = player.getLegalShiftTargetsForCard(card.uuid);
                    if (shiftTargets && shiftTargets.length > 0) {
                        playableCards.push({ card, actionType, targetUuid: shiftTargets[0], score: 100 });
                    }
                }
            }
        }

        if (playableCards.length === 0) return null;

        playableCards.sort((a, b) => b.score - a.score);
        const best = playableCards[0];

        return {
            type: 'directAction',
            sourceCardUuid: best.card.uuid,
            actionType: best.actionType,
            targetCardUuids: best.targetUuid ? [best.targetUuid] : undefined,
        };
    }

    private tryChallengeOpponent(game: Game, player: Player, selectableCards: Card[]): BotDecision | null {
        const myCharacters = selectableCards.filter((card) =>
            card.zoneName === ZoneName.Character && card.controller === player
        );

        const challengers: Array<{ card: Card; targetUuid: string; score: number }> = [];

        for (const card of myCharacters) {
            const actions = card.getActions();
            const challengeAction = actions.find(
                (a) => a.getActionType() === CardActionType.Challenge && a.meetsRequirements(a.createContext(player)) === ''
            );
            if (!challengeAction) continue;

            const challengeTargets = player.getLegalChallengeTargetsForCard(card.uuid);
            if (!challengeTargets || challengeTargets.length === 0) continue;

            for (const targetUuid of challengeTargets) {
                const target = game.findAnyCardInAnyList(targetUuid);
                if (!target) continue;

                const myStrength = (card as any).strength ?? 0;
                const myWillpower = (card as any).willpower ?? 0;
                const myDamage = (card as any).damage ?? 0;
                const targetStrength = (target as any).strength ?? 0;
                const targetWillpower = (target as any).willpower ?? 0;
                const targetDamage = (target as any).damage ?? 0;
                const targetQuestValue = (target as any).questValue ?? 0;

                const iKillTarget = myStrength >= (targetWillpower - targetDamage);
                const targetKillsMe = targetStrength >= (myWillpower - myDamage);

                let score = 0;
                if (iKillTarget && !targetKillsMe) score += 10 + targetQuestValue;
                else if (iKillTarget && targetKillsMe) score += targetQuestValue * 2;
                else if (!iKillTarget) score += (player.opponent?.lore ?? 0) >= 15 ? 1 : -10;

                if (score > 0) challengers.push({ card, targetUuid, score });
            }
        }

        if (challengers.length === 0) return null;

        challengers.sort((a, b) => b.score - a.score);
        const best = challengers[0];

        return {
            type: 'directAction',
            sourceCardUuid: best.card.uuid,
            actionType: CardActionType.Challenge,
            targetCardUuids: [best.targetUuid],
        };
    }

    private tryQuest(game: Game, player: Player, selectableCards: Card[], prompt: PromptState): BotDecision | null {
        const questableCards = selectableCards.filter((card) => {
            if (card.zoneName !== ZoneName.Character || card.controller !== player) return false;
            const actions = card.getActions();
            return actions.some((a) => a.isQuestAction() && a.meetsRequirements(a.createContext(player)) === '');
        });

        if (questableCards.length === 0) return null;

        const opponentReadyCharacters = game.findAnyCardsInPlay().filter(
            (card) => card.controller === player.opponent &&
                       card.zoneName === ZoneName.Character &&
                       !(card as any).exerted
        );

        if (opponentReadyCharacters.length === 0) {
            const questAllBtn = this.clickButton(prompt, 'Quest All');
            if (questAllBtn) return questAllBtn;
        }

        const scored = questableCards.map((card) => {
            const questValue = (card as any).questValue ?? 0;
            let score = questValue * 3;
            if ((card as any).willpower <= 2) score += 2;
            if ((player.lore ?? 0) + questValue >= 20) score += 100;
            return { card, score };
        });
        scored.sort((a, b) => b.score - a.score);

        const winner = scored.find((s) => (player.lore ?? 0) + ((s.card as any).questValue ?? 0) >= 20);
        if (winner) {
            return { type: 'directAction', sourceCardUuid: winner.card.uuid, actionType: CardActionType.Quest };
        }

        if (opponentReadyCharacters.length <= 1 || (player.lore ?? 0) > (player.opponent?.lore ?? 0)) {
            const questAllBtn = this.clickButton(prompt, 'Quest All');
            if (questAllBtn) return questAllBtn;
        }

        return { type: 'directAction', sourceCardUuid: scored[0].card.uuid, actionType: CardActionType.Quest };
    }

    private tryUseAbility(player: Player, selectableCards: Card[]): BotDecision | null {
        const inPlayCards = selectableCards.filter((card) =>
            card.controller === player &&
            (card.zoneName === ZoneName.Character || card.zoneName === ZoneName.Item || card.zoneName === ZoneName.Location)
        );

        for (const card of inPlayCards) {
            const actions = card.getActions();
            const otherAction = actions.find(
                (a) => a.getActionType() === CardActionType.Other && a.meetsRequirements(a.createContext(player)) === ''
            );
            if (otherAction) {
                return { type: 'directAction', sourceCardUuid: card.uuid, actionType: CardActionType.Other };
            }
        }

        return null;
    }

    // =====================================================================
    // BUTTON PROMPTS — menus, choices, initiative, mulligan
    // =====================================================================

    private handleButtonPrompt(game: Game, player: Player, prompt: PromptState): BotDecision {
        const title = (prompt.promptTitle || prompt.menuTitle || '').toLowerCase();

        // First player choice — always choose self
        if (title.includes('choose starting player') || title.includes('first player') || title.includes('choose who begins')) {
            const selfBtn = this.clickButton(prompt, 'Yourself');
            if (selfBtn) return selfBtn;
        }

        // Mulligan — click "Keep Hand" (for simplicity, always keep)
        if (title.includes('mulligan')) {
            const keepBtn = this.clickButton(prompt, 'Keep Hand') ?? this.clickButton(prompt, 'Keep') ?? this.clickButton(prompt, 'Done');
            if (keepBtn) return keepBtn;
        }

        // Game over
        if (title.includes('game over') || title.includes('winner')) {
            return this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
        }

        // For handler menus (card ability choices) — prefer non-Cancel options
        const nonCancelButtons = prompt.buttons.filter((b) => !b.disabled && b.text.toLowerCase() !== 'cancel');
        if (nonCancelButtons.length > 0) {
            const btn = nonCancelButtons[0];
            return { type: 'menuButton', arg: btn.arg, uuid: prompt.promptUuid, method: btn.command };
        }

        return this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
    }

    // =====================================================================
    // CARD SELECTION — targeting prompts
    // =====================================================================

    private handleCardSelection(game: Game, player: Player, prompt: PromptState): BotDecision {
        const selectableCards = player.promptState.selectableCards;

        if (selectableCards.length === 0) {
            // No legal targets — click Done or Cancel
            return this.clickButton(prompt, 'Done') ?? this.clickButton(prompt, 'Cancel') ?? this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
        }

        // For single-select: pick the best target
        if (prompt.selectCardMode === 'single') {
            const best = this.pickBestTarget(player, selectableCards);
            return { type: 'cardClicked', cardUuid: best.uuid };
        }

        // For multi-select: select the first card then click done
        const first = this.pickBestTarget(player, selectableCards);
        return { type: 'cardClicked', cardUuid: first.uuid };
    }

    private pickBestTarget(player: Player, cards: Card[]): Card {
        // Prefer opponent's cards over our own
        const opponentCards = cards.filter((c) => c.controller !== player);
        const pool = opponentCards.length > 0 ? opponentCards : cards;

        // Score by threat level
        const scored = pool.map((card) => {
            let score = 0;
            const questValue = (card as any).questValue ?? 0;
            const strength = (card as any).strength ?? 0;
            const willpower = (card as any).willpower ?? 0;

            score += questValue * 3;
            score += strength;
            score += willpower;

            return { card, score };
        });

        scored.sort((a, b) => b.score - a.score);
        return scored[0]?.card ?? cards[0];
    }

    // =====================================================================
    // DISPLAY CARDS — selection from revealed cards
    // =====================================================================

    private handleDisplayCards(game: Game, player: Player, prompt: PromptState): BotDecision {
        const title = (prompt.promptTitle || prompt.menuTitle || '').toLowerCase();

        // Mulligan: just keep the hand (click Done immediately)
        if (title.includes('mulligan')) {
            return this.clickButton(prompt, 'Done') ?? this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
        }

        // For other display card prompts: if there are selectable cards, pick the first one
        const selectableDisplayCards = prompt.displayCards?.filter(
            (dc) => dc.selectionState === 'selectable'
        );

        if (selectableDisplayCards?.length > 0) {
            const card = selectableDisplayCards[0];
            return { type: 'menuButton', arg: card.cardUuid, uuid: prompt.promptUuid, method: 'menuButton' };
        }

        // Check for per-card buttons
        if (prompt.perCardButtons?.length > 0) {
            return this.handlePerCardButtons(prompt);
        }

        // Click Done or first button
        return this.clickButton(prompt, 'Done') ?? this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
    }

    // =====================================================================
    // ORDER CARDS
    // =====================================================================

    private handleOrderCards(prompt: PromptState): BotDecision {
        // Accept the default order
        const uuids = prompt.displayCards?.map((dc) => dc.cardUuid).join(',') ?? '';
        return { type: 'menuButton', arg: uuids, uuid: prompt.promptUuid, method: 'menuButton' };
    }

    // =====================================================================
    // PER-CARD BUTTONS (e.g., "Put on top" / "Put on bottom")
    // =====================================================================

    private handlePerCardButtons(prompt: PromptState): BotDecision {
        // Find a non-disabled per-card button — prefer "Put on top" or first option
        const enabledBtns = prompt.perCardButtons.filter((b) => !b.disabled);
        if (enabledBtns.length === 0) {
            return this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
        }

        const btn = enabledBtns[0];
        const displayCard = prompt.displayCards?.[0];

        if (displayCard) {
            // For perCardMenuButton: arg, cardUuid, promptUuid, command
            return { type: 'menuButton', arg: btn.arg, uuid: prompt.promptUuid, method: btn.command };
        }

        return { type: 'menuButton', arg: btn.arg, uuid: prompt.promptUuid, method: btn.command };
    }

    // =====================================================================
    // DISTRIBUTE AMONG TARGETS
    // =====================================================================

    private handleDistributeAmongTargets(player: Player, prompt: PromptState): BotDecision {
        const data = prompt.distributeAmongTargets;
        if (!data) {
            return this.clickButton(prompt, 'Done') ?? this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
        }

        const targets = player.promptState.selectableCards;
        if (targets.length === 0) {
            return this.clickButton(prompt, 'Done') ?? this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
        }

        // Distribute all to the first target (simple strategy)
        const amount = data.amount ?? 1;
        const maxPerTarget = data.maxPerTarget ?? amount;
        const distribution = [];
        let remaining = amount;

        for (const target of targets) {
            if (remaining <= 0) break;
            const give = Math.min(remaining, maxPerTarget);
            distribution.push({ uuid: target.uuid, amount: give });
            remaining -= give;
        }

        return {
            type: 'statefulPromptResults',
            results: { type: data.type, valueDistribution: distribution },
            uuid: prompt.promptUuid,
        };
    }

    // =====================================================================
    // DROPDOWN LIST
    // =====================================================================

    private handleDropdownList(prompt: PromptState): BotDecision {
        const option = prompt.dropdownListOptions[0];
        return { type: 'menuButton', arg: option, uuid: prompt.promptUuid };
    }

    // =====================================================================
    // HELPERS
    // =====================================================================

    private clickButton(prompt: PromptState, text: string): BotDecision | null {
        const button = prompt.buttons?.find(
            (b) => !b.disabled && b.text.toLowerCase() === text.toLowerCase()
        );
        if (!button) return null;
        return { type: 'menuButton', arg: this.parseArg(button.arg), uuid: prompt.promptUuid, method: button.command };
    }

    private clickFirstEnabledButton(prompt: PromptState): BotDecision | null {
        const button = prompt.buttons?.find((b) => !b.disabled);
        if (!button) return null;
        return { type: 'menuButton', arg: this.parseArg(button.arg), uuid: prompt.promptUuid, method: button.command };
    }

    /**
     * HandlerMenuPrompt stores choice buttons with numeric args (indices).
     * When serialized they become strings, but menuCommand() checks typeof arg:
     * - string → card lookup path (wrong for choice buttons)
     * - number → handler index path (correct)
     * So we must restore the numeric type for integer-valued args.
     */
    private parseArg(arg: string): string | number {
        if (/^\d+$/.test(String(arg))) {
            return parseInt(arg, 10);
        }
        return arg;
    }
}

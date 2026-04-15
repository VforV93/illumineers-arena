import type Game from '../game/core/Game';
import type { Player } from '../game/core/Player';
import type { Card } from '../game/core/card/Card';
import type { ICharacterCard } from '../game/core/card/propertyMixins/CharacterProperties';
import type { IPlayableCard } from '../game/core/card/baseClasses/PlayableCard';
import { CardActionType, ZoneName } from '../game/core/Constants';
import { botLog, botError } from './BotLogger';

export type BotDecision =
  | { type: 'menuButton'; arg: string | number; uuid: string; method?: string }
  | { type: 'perCardMenuButton'; arg: string | number; cardUuid: string; uuid: string; method?: string }
  | { type: 'cardClicked'; cardUuid: string }
  | { type: 'directAction'; sourceCardUuid: string; actionType: string; targetCardUuids?: string[] }
  | { type: 'statefulPromptResults'; results: any; uuid: string }
  | { type: 'none' };

interface PromptState {
    menuTitle: string;
    promptTitle: string;
    promptUuid: string;
    promptType: string;
    buttons: { text: string; arg: string; command?: string; disabled?: boolean; method?: string }[];
    selectCardMode: string | null;
    displayCards: { cardUuid: string; selectionState: string; internalName?: string }[];
    dropdownListOptions: string[];
    perCardButtons: { text: string; arg: string; command?: string; disabled?: boolean }[];
    distributeAmongTargets: any;
    selectOrder: boolean;
    gameObject?: any;
}

export class BotDecisionEngine {
    private hasInkedThisTurn = false;
    private failedCardUuids = new Set<string>();

    public resetTurnState(): void {
        this.hasInkedThisTurn = false;
        this.failedCardUuids.clear();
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

            // Handle card selection prompts BEFORE button prompts —
            // many selection prompts (e.g., "Choose a card to Sing with") have
            // selectable cards AND a Cancel button. We should pick a card first.
            if (prompt.selectCardMode || player.promptState.selectableCards.length > 0) {
                return this.handleCardSelection(game, player, prompt);
            }

            // Handle button prompts (menus, choices, etc.)
            if (prompt.buttons?.length > 0) {
                return this.handleButtonPrompt(prompt);
            }

            return { type: 'none' };
        } catch (err) {
            const error = err instanceof Error ? err : new Error(String(err));
            botError(`BotDecisionEngine: error making decision — ${error.message}\n${error.stack}`);
            // Fallback: try to click any enabled button
            return this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
        }
    }

    // =====================================================================
    // HELPERS — type narrowing
    // =====================================================================

    /** Narrow Card to ICharacterCard. Works for cards in any zone. */
    private asCharacter(card: Card): ICharacterCard | null {
        return card.isCharacter() ? card : null;
    }

    /** Narrow Card to IPlayableCard (has printedCost, exerted). Works for characters, items, locations. */
    private asPlayable(card: Card): IPlayableCard | null {
        return card.isPlayable() ? card : null;
    }

    /** Filter selectable cards to in-play characters controlled by the given player. */
    private getMyCharactersInPlay(cards: Card[], player: Player): ICharacterCard[] {
        return cards.filter(
            (c): c is ICharacterCard => c.isCharacter() && c.zoneName === ZoneName.Character && c.controller === player
        );
    }

    private isWaitingPrompt(prompt: PromptState): boolean {
        if (!prompt || !prompt.promptUuid) {
            return true;
        }
        const title = (prompt.menuTitle || '').toLowerCase();
        return title.startsWith('waiting for opponent') || title === '';
    }

    // =====================================================================
    // ACTION WINDOW — the core gameplay loop
    // =====================================================================

    private handleActionWindow(game: Game, player: Player, prompt: PromptState): BotDecision {
        const selectableCards = player.promptState.selectableCards;

        // --- Property dump: show all relevant stats for selectable cards ---
        for (const card of selectableCards) {
            const playable = this.asPlayable(card);
            const char = this.asCharacter(card);
            const inPlay = card.zoneName === ZoneName.Character || card.zoneName === ZoneName.Item || card.zoneName === ZoneName.Location;
            if (char && inPlay) {
                botLog(
                    `[Bot] Card: "${card.title}" zone=${card.zoneName} str=${char.getStrength()} will=${char.getWillpower()} qv=${char.getQuestValue()} dmg=${char.damage} cost=${char.printedCost}`
                );
            } else if (char) {
                botLog(
                    `[Bot] Card: "${card.title}" zone=${card.zoneName} str=${char.getStrength()} will=${char.getWillpower()} qv=${char.getQuestValue()} cost=${char.printedCost}`
                );
            } else {
                botLog(`[Bot] Card: "${card.title}" zone=${card.zoneName} cost=${playable?.printedCost ?? '?'}`);
            }
        }

        // --- Game state context (used by all sub-decisions) ---
        const myLore = player.lore ?? 0;
        const opponentLore = player.opponent?.lore ?? 0;
        const opponentCloseToWinning = opponentLore >= 14;

        // 1. Ink — InkCardSystem defaults isVisible:false, so inkedThisTurnVisible is
        // always false after a normal ink action and cannot be used as a reliable guard.
        // hasInkedThisTurn is the sole source of truth; it is reset by resetTurnState()
        // which is called on every new action window UUID (new turn) in BotPlayer.
        if (!this.hasInkedThisTurn) {
            const inkDecision = this.tryInkCard(player, selectableCards);
            if (inkDecision) {
                this.hasInkedThisTurn = true;
                return inkDecision;
            }
        }

        // 2. Play cards from hand
        const playDecision = this.tryPlayCard(game, player, selectableCards);
        if (playDecision) {
            return playDecision;
        }

        // 3. Use abilities (items, locations) before combat/quest decisions
        const abilityDecision = this.tryUseAbility(player, selectableCards);
        if (abilityDecision) {
            return abilityDecision;
        }

        // 4. Smart challenge/quest decision
        const bestChallenge = this.evaluateBestChallenge(game, player, selectableCards, myLore, opponentLore);
        const bestQuest = this.evaluateBestQuest(game, player, selectableCards, myLore, opponentLore);

        botLog(`[Bot] Action window: challenge=${bestChallenge?.score ?? 'N/A'} quest=${bestQuest?.score ?? 'N/A'}`);

        // Always take lethal quest if available
        if (bestQuest && bestQuest.isLethal) {
            return bestQuest.decision;
        }

        // Late game: count exact lore — if opponent can win next turn, MUST challenge their threats
        if (opponentCloseToWinning && bestChallenge && bestChallenge.deniesCriticalLore) {
            return bestChallenge.decision;
        }

        // Pick whichever action scores higher; challenges win ties
        if (bestChallenge && bestQuest) {
            botLog(`[Bot] Challenge(${bestChallenge.score}) vs Quest(${bestQuest.score}) — picking ${bestChallenge.score >= bestQuest.score ? 'challenge' : 'quest'}`);
            return bestChallenge.score >= bestQuest.score ? bestChallenge.decision : bestQuest.decision;
        }
        if (bestChallenge) {
            return bestChallenge.decision;
        }
        if (bestQuest) {
            return bestQuest.decision;
        }

        // 5. No scored action found — always challenge or quest rather than passing
        const forcedChallenge = this.forceChallengeAny(game, player, selectableCards);
        if (forcedChallenge) {
            return forcedChallenge;
        }
        const forcedQuest = this.forceQuestAny(player, selectableCards);
        if (forcedQuest) {
            return forcedQuest;
        }

        // 6. Pass (only if no character can challenge or quest at all)
        return this.clickButton(prompt, 'Pass') ?? this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
    }

    // =====================================================================
    // CHALLENGE EVALUATION
    // =====================================================================

    private evaluateBestChallenge(
        game: Game, player: Player, selectableCards: Card[],
        _myLore: number, opponentLore: number
    ): { decision: BotDecision; score: number; deniesCriticalLore: boolean; reason?: string } | null {
        const myCharacters = this.getMyCharactersInPlay(selectableCards, player);

        const opponentCloseToWinning = opponentLore >= 14;

        const myCharactersInPlay = game.findAnyCardsInPlay().filter(
            (c) => c.controller === player && c.zoneName === ZoneName.Character
        );
        const opponentAllCharacters = game.findAnyCardsInPlay().filter(
            (c) => c.controller === player.opponent && c.zoneName === ZoneName.Character
        );
        const opponentHasBoardAdvantage = opponentAllCharacters.length > myCharactersInPlay.length;

        const opponentExerted = opponentAllCharacters.filter((c) => c.isCharacter() && c.zoneName === ZoneName.Character && (c as ICharacterCard).exerted);

        if (myCharacters.length === 0) {
            botLog(`[Bot] Challenge → N/A: no ready characters in play (opponentChars=${opponentAllCharacters.length} opponentExerted=${opponentExerted.length})`);
            return null;
        }

        botLog(`[Bot] Challenge eval: myChars=${myCharacters.length} opponentChars=${opponentAllCharacters.length} opponentExerted=${opponentExerted.length}`);

        // Log each exerted opponent so we know what's targetable
        for (const opp of opponentExerted) {
            if (opp.isCharacter()) {
                const oc = opp as ICharacterCard;
                botLog(`[Bot] Opponent exerted: ${oc.title} str=${oc.getStrength()} will=${oc.getWillpower()} dmg=${oc.damage} qv=${oc.getQuestValue()} cost=${oc.printedCost}`);
            }
        }

        let best: { card: ICharacterCard; targetUuid: string; score: number; deniesCriticalLore: boolean } | null = null;

        for (const card of myCharacters) {
            const actions = card.getActions();

            const rawChallengeAction = actions.find((a) => a.getActionType() === CardActionType.Challenge);
            if (!rawChallengeAction) {
                botLog(`[Bot] Challenge skip ${card.title} (str=${card.getStrength()} will=${card.getWillpower()}): no Challenge action`);
                continue;
            }
            const reqResult = rawChallengeAction.meetsRequirements(rawChallengeAction.createContext(player));
            if (reqResult !== '') {
                botLog(`[Bot] Challenge skip ${card.title} (str=${card.getStrength()} will=${card.getWillpower()}): req="${reqResult}"`);
                continue;
            }

            const challengeTargets = player.getLegalChallengeTargetsForCard(card.uuid);
            if (!challengeTargets || challengeTargets.length === 0) {
                botLog(`[Bot] Challenge skip ${card.title} (str=${card.getStrength()} will=${card.getWillpower()}): no legal targets`);
                continue;
            }

            const myStr = card.getStrength();
            if (myStr === 0) {
                botLog(`[Bot] Challenge skip ${card.title}: str=0 → will quest instead`);
                continue;
            }
            const myWill = card.getWillpower();
            const myDmg = card.damage;
            const myQuestVal = card.getQuestValue();
            const myCost = card.printedCost;

            for (const targetUuid of challengeTargets) {
                const target = game.findAnyCardInAnyList(targetUuid);
                if (!target) {
                    continue;
                }
                const tChar = this.asCharacter(target);
                if (!tChar) {
                    continue;
                }

                const tStr = tChar.getStrength();
                const tWill = tChar.getWillpower();
                const tDmg = tChar.damage;
                const tQuestVal = tChar.getQuestValue();
                const tCost = tChar.printedCost;

                const iKillTarget = myStr >= (tWill - tDmg);
                const targetKillsMe = tStr >= (myWill - myDmg);

                const futureLoreDenied = iKillTarget ? tQuestVal * 2 : tQuestVal * 0.5;
                const tradeValue = iKillTarget ? (tCost - myCost) : -myCost;

                let score = 0;
                let deniesCriticalLore = false;

                if (iKillTarget && !targetKillsMe) {
                    score += 8 + futureLoreDenied * 3;
                    if (tradeValue > 0) {
                        score += tradeValue * 2;
                    }
                } else if (iKillTarget && targetKillsMe) {
                    score += futureLoreDenied * 2;
                    if (tradeValue >= 0) {
                        score += 3;
                    }
                    if (tradeValue < -2 && tQuestVal <= 1 && !opponentCloseToWinning) {
                        score -= 5;
                    }
                } else {
                    if (opponentCloseToWinning && tQuestVal >= 2) {
                        score += 2;
                    }
                }

                if (tQuestVal >= 2) {
                    score += tQuestVal * 2;
                }
                if (tQuestVal >= 3) {
                    score += 5;
                }

                if (opponentCloseToWinning && iKillTarget) {
                    if (opponentLore + tQuestVal >= 20) {
                        score += 30;
                        deniesCriticalLore = true;
                    }
                }

                if (tQuestVal <= 1 && !iKillTarget && !opponentCloseToWinning) {
                    score -= 10;
                }

                if (myQuestVal >= 2 && score < myQuestVal * 3 && !opponentCloseToWinning) {
                    score -= myQuestVal * 2;
                }

                if (opponentHasBoardAdvantage && iKillTarget) {
                    score += 4;
                }

                botLog(`[Bot] Challenge candidate: ${card.title} → ${tChar.title} | score=${score} iKill=${iKillTarget} survivesMe=${!targetKillsMe} futureLore=${futureLoreDenied.toFixed(1)} deniesCritical=${deniesCriticalLore}`);

                if (score > 0 && (!best || score > best.score)) {
                    best = { card, targetUuid, score, deniesCriticalLore };
                }
            }
        }

        if (!best) {
            botLog('[Bot] Challenge result: N/A — no candidate scored > 0');
            return null;
        }
        const bestTargetCard = game.findAnyCardInAnyList(best.targetUuid);
        const bestTarget = bestTargetCard ? this.asCharacter(bestTargetCard) : null;
        botLog(`[Bot] Challenge result: ${best.card.title} → ${bestTarget?.title ?? best.targetUuid} | score=${best.score}`);
        return {
            decision: {
                type: 'directAction',
                sourceCardUuid: best.card.uuid,
                actionType: CardActionType.Challenge,
                targetCardUuids: [best.targetUuid],
            },
            score: best.score,
            deniesCriticalLore: best.deniesCriticalLore,
        };
    }

    // =====================================================================
    // QUEST EVALUATION
    // =====================================================================

    private evaluateBestQuest(
        game: Game, player: Player, selectableCards: Card[],
        myLore: number, opponentLore: number
    ): { decision: BotDecision; score: number; isLethal: boolean } | null {
        const questableCards = this.getMyCharactersInPlay(selectableCards, player).filter((card) =>
            card.getActions().some((a) => a.isQuestAction() && a.meetsRequirements(a.createContext(player)) === '')
        );

        if (questableCards.length === 0) {
            return null;
        }

        const opponentReadyCharacters = this.getMyCharactersInPlay(game.findAnyCardsInPlay(), player.opponent).filter(
            (c) => !c.exerted
        );

        const maxOpponentStr = opponentReadyCharacters.reduce(
            (max, c) => Math.max(max, c.getStrength()), 0
        );

        const myCharactersInPlay = this.getMyCharactersInPlay(game.findAnyCardsInPlay(), player);
        const opponentAllCharacters = this.getMyCharactersInPlay(game.findAnyCardsInPlay(), player.opponent);
        const opponentHasBoardAdvantage = opponentAllCharacters.length > myCharactersInPlay.length;

        const iAmAhead = myLore > opponentLore;
        const opponentCloseToWinning = opponentLore >= 14;
        let best: { card: ICharacterCard; score: number; isLethal: boolean } | null = null;

        const totalQuestValue = questableCards.reduce((sum, c) => sum + c.getQuestValue(), 0);
        const allQuestIsLethal = myLore + totalQuestValue >= 20;

        for (const card of questableCards) {
            const qv = card.getQuestValue();
            const will = card.getWillpower();
            const dmg = card.damage;
            const cost = card.printedCost;
            const str = card.getStrength();
            const remainingHealth = will - dmg;

            const isLethal = allQuestIsLethal || myLore + qv >= 20;

            let score = 0;

            if (isLethal) {
                score += 1000 * qv;
            } else {
                score += qv * 4;

                if (cost <= 2 && qv >= 1) {
                    score += 3;
                }

                if (qv >= 2) {
                    score += qv * 2;
                }

                // 0-strength characters can't deal damage — always prefer questing with them
                if (str === 0) {
                    score += 18;
                }

                if (opponentReadyCharacters.length > 0 && maxOpponentStr >= remainingHealth) {
                    if (cost <= 3) {
                        score += 1;
                    } else if (cost >= 5) {
                        score -= 6;
                    } else {
                        score -= 2;
                    }
                }

                if (opponentHasBoardAdvantage) {
                    score -= 2;
                }

                if (iAmAhead) {
                    score += 2;
                }

                if (opponentCloseToWinning && cost >= 4) {
                    score -= 4;
                }

                if (cost >= 5 && !iAmAhead && opponentReadyCharacters.length > 0) {
                    score -= 3;
                }
            }

            botLog(`[Bot] Quest candidate: ${card.title} | score=${score} qv=${qv} isLethal=${isLethal} cost=${cost}`);

            if (score > 0 && (!best || score > best.score)) {
                best = { card, score, isLethal };
            }
        }

        if (!best || best.score <= 0) {
            return null;
        }
        botLog(`[Bot] Best quest: ${best.card.title} | score=${best.score}`);
        return {
            decision: { type: 'directAction', sourceCardUuid: best.card.uuid, actionType: CardActionType.Quest },
            score: best.score,
            isLethal: best.isLethal,
        };
    }

    /** Challenge with ANY card that has legal targets (forced action). */
    private forceChallengeAny(game: Game, player: Player, selectableCards: Card[]): BotDecision | null {
        const myCharacters = this.getMyCharactersInPlay(selectableCards, player);
        for (const card of myCharacters) {
            const hasChallenge = card.getActions().some(
                (a) => a.getActionType() === CardActionType.Challenge && a.meetsRequirements(a.createContext(player)) === ''
            );
            if (!hasChallenge) {
                continue;
            }
            const targets = player.getLegalChallengeTargetsForCard(card.uuid);
            if (targets && targets.length > 0) {
                return { type: 'directAction', sourceCardUuid: card.uuid, actionType: CardActionType.Challenge, targetCardUuids: [targets[0]] };
            }
        }
        return null;
    }

    /** Quest with any character (forced action). */
    private forceQuestAny(player: Player, selectableCards: Card[]): BotDecision | null {
        const myCharacters = this.getMyCharactersInPlay(selectableCards, player);
        for (const card of myCharacters) {
            const hasQuest = card.getActions().some((a) => a.isQuestAction() && a.meetsRequirements(a.createContext(player)) === '');
            if (hasQuest) {
                return { type: 'directAction', sourceCardUuid: card.uuid, actionType: CardActionType.Quest };
            }
        }
        return null;
    }

    private tryInkCard(player: Player, selectableCards: Card[]): BotDecision | null {
        const handCards = selectableCards.filter((card) => card.zoneName === ZoneName.Hand);
        const inkableCards = handCards.filter((card) => {
            return card.getActions().some((a) => a.getActionType() === CardActionType.Ink && a.meetsRequirements(a.createContext(player)) === '');
        });

        if (inkableCards.length === 0) {
            return null;
        }
        if (player.handZone.cards.length <= 2) {
            return null;
        }

        const scored = inkableCards.map((card) => {
            let score = 0;
            const playable = this.asPlayable(card);
            const cost = playable?.printedCost ?? 0;
            const inkCount = player.readyInksCount + player.exertedInkCount;

            if (cost > inkCount + 2) {
                score += 3;
            }

            const questValue = this.asCharacter(card)?.getQuestValue() ?? 0;
            score += Math.max(0, 3 - questValue);

            const handDuplicates = player.handZone.cards.filter((c) => c.title === card.title).length;
            if (handDuplicates > 1) {
                score += 2;
            }

            if (inkCount < 3) {
                score += Math.min(cost, 3);
            }

            return { card, score };
        });

        scored.sort((a, b) => b.score - a.score);
        return { type: 'directAction', sourceCardUuid: scored[0].card.uuid, actionType: CardActionType.Ink };
    }

    private tryPlayCard(game: Game, player: Player, selectableCards: Card[]): BotDecision | null {
        const handCards = selectableCards.filter((card) => card.zoneName === ZoneName.Hand && !this.failedCardUuids.has(card.uuid));
        const playableCards: { card: Card; actionType: CardActionType; targetUuid?: string; score: number }[] = [];

        for (const card of handCards) {
            const actions = card.getActions();
            for (const action of actions) {
                const actionType = action.getActionType();
                if (action.meetsRequirements(action.createContext(player)) !== '') {
                    continue;
                }

                if (actionType === CardActionType.Play || actionType === CardActionType.PlayWithSing || actionType === CardActionType.PlayWithSingTogether) {
                    let score = 0;
                    const cost = this.asPlayable(card)?.printedCost ?? 0;
                    if (actionType === CardActionType.PlayWithSing || actionType === CardActionType.PlayWithSingTogether) {
                        score += 8;
                    }
                    if (card.isCharacter()) {
                        score += 3;
                    }
                    score += Math.max(0, 6 - cost);
                    score += this.asCharacter(card)?.getQuestValue() ?? 0;
                    playableCards.push({ card, actionType, score });
                } else if (actionType === CardActionType.PlayWithShift) {
                    const shiftTargets = player.getLegalShiftTargetsForCard(card.uuid);
                    if (shiftTargets && shiftTargets.length > 0) {
                        playableCards.push({ card, actionType, targetUuid: shiftTargets[0], score: 100 });
                    }
                }
            }
        }

        if (playableCards.length === 0) {
            return null;
        }

        playableCards.sort((a, b) => b.score - a.score);
        const best = playableCards[0];

        return {
            type: 'directAction',
            sourceCardUuid: best.card.uuid,
            actionType: best.actionType,
            targetCardUuids: best.targetUuid ? [best.targetUuid] : undefined,
        };
    }

    private tryUseAbility(player: Player, selectableCards: Card[]): BotDecision | null {
        const inPlayCards = selectableCards.filter((card) =>
            card.controller === player &&
            !this.failedCardUuids.has(card.uuid) &&
            (card.zoneName === ZoneName.Character || card.zoneName === ZoneName.Item || card.zoneName === ZoneName.Location)
        );

        for (const card of inPlayCards) {
            const otherAction = card.getActions().find(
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

    private handleButtonPrompt(prompt: PromptState): BotDecision {
        const title = (prompt.promptTitle || prompt.menuTitle || '').toLowerCase();

        if (title.includes('choose starting player') || title.includes('first player') || title.includes('choose who begins')) {
            const selfBtn = this.clickButton(prompt, 'Yourself');
            if (selfBtn) {
                return selfBtn;
            }
        }

        if (title.includes('mulligan')) {
            const keepBtn = this.clickButton(prompt, 'Keep Hand') ?? this.clickButton(prompt, 'Keep') ?? this.clickButton(prompt, 'Done');
            if (keepBtn) {
                return keepBtn;
            }
        }

        if (title.includes('game over') || title.includes('winner')) {
            return this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
        }

        const nonCancelButtons = prompt.buttons.filter((b) => !b.disabled && b.text.toLowerCase() !== 'cancel');
        if (nonCancelButtons.length > 0) {
            const btn = nonCancelButtons[0];
            return { type: 'menuButton', arg: this.parseArg(btn.arg), uuid: prompt.promptUuid, method: btn.command };
        }

        return this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
    }

    // =====================================================================
    // CARD SELECTION — targeting prompts
    // =====================================================================

    private handleCardSelection(game: Game, player: Player, prompt: PromptState): BotDecision {
        const selectableCards = player.promptState.selectableCards;

        if (selectableCards.length === 0) {
            if (prompt.gameObject) {
                const uuid = typeof prompt.gameObject === 'string' ? prompt.gameObject : (prompt.gameObject as { uuid?: string }).uuid ?? '';
                this.failedCardUuids.add(uuid);
            }
            return this.clickButton(prompt, 'Done') ?? this.clickButton(prompt, 'Cancel') ?? this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
        }

        const best = this.pickBestTarget(player, selectableCards);
        return { type: 'cardClicked', cardUuid: best.uuid };
    }

    private pickBestTarget(player: Player, cards: Card[]): Card {
        const opponentCards = cards.filter((c) => c.controller !== player);
        const pool = opponentCards.length > 0 ? opponentCards : cards;

        const scored = pool.map((card) => {
            let score = 0;
            const char = this.asCharacter(card);
            if (char) {
                score += char.getQuestValue() * 3;
                score += char.getStrength();
                score += char.getWillpower();
            }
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

        // Mulligan: select all cards with printedCost > 4 one per cycle, then Done
        if (title.includes('mulligan')) {
            const allCards = prompt.displayCards ?? [];
            const selectable = allCards.filter((dc) => dc.selectionState === 'selectable');

            // Log full hand once, before any selection is made
            if (selectable.length === allCards.length && allCards.length > 0) {
                const handSummary = allCards.map((dc) => {
                    const c = game.findAnyCardInAnyList(dc.cardUuid);
                    const name = c?.title ?? dc.internalName ?? dc.cardUuid;
                    const cost = c ? (this.asPlayable(c)?.printedCost ?? '?') : '?';
                    return `${name}(${cost})`;
                }).join(', ');
                botLog(`[Bot] Opening hand: ${handSummary}`);
            }
            for (const dc of selectable) {
                const card = game.findAnyCardInAnyList(dc.cardUuid);
                const cost = card ? (this.asPlayable(card)?.printedCost ?? 0) : 0;
                if (cost >= 4) {
                    botLog(`[Bot] Mulligan: selecting ${dc.internalName ?? dc.cardUuid} (cost ${cost})`);
                    return { type: 'menuButton', arg: dc.cardUuid, uuid: prompt.promptUuid, method: 'menuButton' };
                }
            }
            botLog('[Bot] Mulligan: clicking Done');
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

        if (prompt.perCardButtons?.length > 0) {
            return this.handlePerCardButtons(prompt);
        }

        return this.clickButton(prompt, 'Done') ?? this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
    }

    // =====================================================================
    // ORDER CARDS
    // =====================================================================

    private handleOrderCards(prompt: PromptState): BotDecision {
        const uuids = prompt.displayCards?.map((dc) => dc.cardUuid).join(',') ?? '';
        return { type: 'menuButton', arg: uuids, uuid: prompt.promptUuid, method: 'menuButton' };
    }

    // =====================================================================
    // PER-CARD BUTTONS (e.g., "Put on top" / "Put on bottom")
    // =====================================================================

    private handlePerCardButtons(prompt: PromptState): BotDecision {
        const enabledBtns = prompt.perCardButtons.filter((b) => !b.disabled);
        if (enabledBtns.length === 0) {
            return this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
        }

        // Per-card button prompts require game.perCardMenuButton(playerId, arg, cardUuid, uuid, method).
        // Pick the first display card and the first enabled button (e.g. "Put on top").
        const cardUuid = prompt.displayCards?.[0]?.cardUuid;
        if (!cardUuid) {
            return this.clickFirstEnabledButton(prompt) ?? { type: 'none' };
        }

        const btn = enabledBtns[0];
        return { type: 'perCardMenuButton', arg: this.parseArg(btn.arg), cardUuid, uuid: prompt.promptUuid, method: btn.command };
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

        const amount = data.amount ?? 1;
        const maxPerTarget = data.maxPerTarget ?? amount;
        const distribution = [];
        let remaining = amount;

        for (const target of targets) {
            if (remaining <= 0) {
                break;
            }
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
        if (!button) {
            return null;
        }
        return { type: 'menuButton', arg: this.parseArg(button.arg), uuid: prompt.promptUuid, method: button.command };
    }

    private clickFirstEnabledButton(prompt: PromptState): BotDecision | null {
        const button = prompt.buttons?.find((b) => !b.disabled);
        if (!button) {
            return null;
        }
        return { type: 'menuButton', arg: this.parseArg(button.arg), uuid: prompt.promptUuid, method: button.command };
    }

    private parseArg(arg: string): string | number {
        if ((/^\d+$/).test(String(arg))) {
            return parseInt(arg, 10);
        }
        return arg;
    }
}

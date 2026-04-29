import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Player } from '../core/Player';
import type { IFrameworkDefeatCardProperties } from './FrameworkDefeatCardSystem';
import { FrameworkDefeatCardSystem } from './FrameworkDefeatCardSystem';
import type { IMoveToLocationProperties } from './MoveToLocationSystem';
import { MoveToLocationSystem } from './MoveToLocationSystem';
import type { IPutIntoPlayProperties } from './PutIntoPlaySystem';
import { PutIntoPlaySystem } from './PutIntoPlaySystem';
import type { IReadySystemProperties } from './ReadySystem';
import { ReadySystem } from './ReadySystem';
import type { ICardRoundLastingEffectProperties } from './CardTurnLastEffectSystem';
import { CardTurnLastingEffectSystem } from './CardTurnLastEffectSystem';
import type { ISelectCardProperties } from './SelectCardSystem';
import { SelectCardSystem } from './SelectCardSystem';
import { GameSystem } from '../core/gameSystem/GameSystem';
import type { ISimultaneousSystemProperties } from './SimultaneousSystem';
import { SimultaneousSystem } from './SimultaneousSystem';
import type { ISequentialSystemProperties } from './SequentialSystem';
import { SequentialSystem } from './SequentialSystem';
import type { IDrawProperties } from './DrawSystem';
import { DrawSystem } from './DrawSystem';
import type { IPlayModalCardProperties } from './ChooseModalEffectsSystem';
import { ChooseModalEffectsSystem } from './ChooseModalEffectsSystem';
import { GainLoreSystem, type IGainLoreProperties } from './GainLoreSystem';
import type { IExertSystemProperties } from './ExertSystem';
import { ExertSystem } from './ExertSystem';
import type { IDiscardEntireHandSystemProperties } from './DiscardEntireHandSystem';
import { DiscardEntireHandSystem } from './DiscardEntireHandSystem';
import type { IDiscardCardsFromHandProperties } from './DiscardCardsFromHandSystem';
import { DiscardCardsFromHandSystem } from './DiscardCardsFromHandSystem';
import { DamageType, DeckZoneDestination, Duration, PhaseName, PlayType, RelativePlayer, ZoneName } from '../core/Constants';
import type { IAbilityDamageProperties, IDamageProperties } from './DamageSystem';
import { DamageSystem } from './DamageSystem';
import type { IHealProperties } from './HealSystem';
import { HealSystem } from './HealSystem';
import type { IOptionalSystemProperties } from './OptionalSystem';
import { OptionalSystem } from './OptionalSystem';
import type { IMoveCardProperties } from './MoveCardSystem';
import { MoveCardSystem } from './MoveCardSystem';
import type { IDefeatCardProperties } from './DefeatCardSystem';
import { DefeatCardSystem } from './DefeatCardSystem';
import type { IPlayerLastingEffectProperties } from './PlayerLastingEffectSystem';
import { PlayerLastingEffectSystem } from './PlayerLastingEffectSystem';
import type { INoActionSystemProperties } from './NoActionSystem';
import { NoActionSystem } from './NoActionSystem';
import { ExertInkSystem, type IExertInkProperties } from './ExertInkSystem';
import { DamageCounterSystem, type IDamageCounterProperties } from './DamageCounterSystem';
import type { IDistributeHealingSystemProperties } from './DistributeHealingSystem';
import { DistributeHealingSystem } from './DistributeHealingSystem';
import type { IMoveDamageSystemProperties } from './MoveDamageSystem';
import { MoveDamageSystem } from './MoveDamageSystem';
import type { IDistributeInkSystemProperties } from './DistributeInkSystem';
import { DistributeInkSystem } from './DistributeInkSystem';
import type { ICardAttackLastingEffectProperties } from './CardAttackLastingEffectSystem';
import { CardAttackLastingEffectSystem } from './CardAttackLastingEffectSystem';
import type { IInkCardProperties } from './InkCardSystem';
import { InkCardSystem } from './InkCardSystem';
import type { IPlayCardProperties } from './PlayCardSystem';
import { PlayCardSystem } from './PlayCardSystem';
import type { IConditionalSystemProperties } from './ConditionalSystem';
import { ConditionalSystem } from './ConditionalSystem';
import type { IIncreaseNumInkableCardsProperties } from './IncreaseNumInkableCards';
import { IncreaseNumInkableCardsSystem } from './IncreaseNumInkableCards';
import { CardLastingEffectSystem, type ICardLastingEffectProperties } from './CardLastingEffectSystem';
import type { ISearchDeckProperties } from './SearchDeckSystem';
import { SearchDeckSystem } from './SearchDeckSystem';
import type { IDrawSpecificCardProperties } from './DrawSpecificCardSystem';
import { DrawSpecificCardSystem } from './DrawSpecificCardSystem';
import type { IMoveSpecificCardProperties } from './MoveSpecificCardSystem';
import { MoveSpecificCardSystem } from './MoveSpecificCardSystem';
import type { IDelayedEffectProperties } from './DelayedEffectSystem';
import { DelayedEffectSystem, DelayedEffectType } from './DelayedEffectSystem';
import type { IViewCardWithPerCardButtonsProperties } from './ViewCardSystem';
import { ViewCardInteractMode, type IViewAndSelectCardsProperties } from './ViewCardSystem';
import type { IRevealProperties } from './RevealSystem';
import { RevealSystem } from './RevealSystem';
import type { ILookAtProperties } from './LookAtSystem';
import { LookAtSystem } from './LookAtSystem';
import type { IDiscardSpecificCardProperties } from './DiscardSpecificCardSystem';
import { DiscardSpecificCardSystem } from './DiscardSpecificCardSystem';
import type { IShiftProperties } from './ShiftStepsSystem';
import { ShiftStepsSystem } from './ShiftStepsSystem';
import type { IPlayerPhaseLastingEffectProperties } from './PlayerPhaseLastingEffectSystem';
import { PlayerPhaseLastingEffectSystem } from './PlayerPhaseLastingEffectSystem';
import type { ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import type { IRandomSelectionSystemProperties } from './RandomSelectionSystem';
import { RandomSelectionSystem } from './RandomSelectionSystem';
import { PutCardUnderSystem, type IPutCardUnderProperties } from './PutCardUnderSystem';
import type { IPutSpecificCardsUnderProperties } from './PutSpecificCardsUnderSystem';
import { PutSpecificCardsUnderSystem } from './PutSpecificCardsUnderSystem';
import type { IShuffleDeckProperties } from './ShuffleDeckSystem';
import { ShuffleDeckSystem } from './ShuffleDeckSystem';
import type { IDiscardFromDeckProperties } from './DiscardFromDeckSystem';
import { DiscardFromDeckSystem } from './DiscardFromDeckSystem';
import type { IDisplayCardsOrderProperties } from '../core/gameSteps/PromptInterfaces';
import { DisplayCardsForOrderingSystem } from './DisplayCardsForOrderingSystem';


type PropsFactory<Props, TContext extends AbilityContext = AbilityContext> = Props | ((context: TContext) => Props);

// allow block comments without spaces so we can have compact jsdoc descriptions in this file
/* eslint @stylistic/lines-around-comment: off */


export function frameworkDefeat<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IFrameworkDefeatCardProperties, TContext>) {
    return new FrameworkDefeatCardSystem<TContext>(propertyFactory);
}

// /**
//  * default status = ordinary
//  */
export function putIntoPlay<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IPutIntoPlayProperties, TContext> = {}) {
    return new PutIntoPlaySystem<TContext>(propertyFactory);
}

export function putIntoPlayShift<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IShiftProperties<TContext>, TContext> = {}) {
    return new ShiftStepsSystem<TContext>(propertyFactory);
}

export function moveToLocation<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IMoveToLocationProperties, TContext> = {}) {
    return new MoveToLocationSystem<TContext>(propertyFactory);
}

export function increaseNumInkableCards<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IIncreaseNumInkableCardsProperties, TContext>) {
    return new IncreaseNumInkableCardsSystem<TContext>(propertyFactory);
}

export function draw<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IDrawProperties, TContext> = {}) {
    return new DrawSystem<TContext>(propertyFactory);
}

/**
 * default amount = 1
 */
export function drawSpecificCard<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IDrawSpecificCardProperties, TContext> = {}) {
    return new DrawSpecificCardSystem<TContext>(propertyFactory);
}

export function forThisPhasePlayerEffect<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IPlayerPhaseLastingEffectProperties, TContext>) {
    return new PlayerPhaseLastingEffectSystem<TContext>(propertyFactory);
}

export function moveToTopOfDeck<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<ICardTargetSystemProperties, TContext>) {
    return new MoveCardSystem<TContext>(
        GameSystem.appendToPropertiesOrPropertyFactory<IMoveCardProperties, 'destination'>(
            propertyFactory,
            { destination: DeckZoneDestination.DeckTop }
        )
    );
}

export function displayCardsForOrdering<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IDisplayCardsOrderProperties, TContext>) {
    return new DisplayCardsForOrderingSystem<TContext>(propertyFactory);
}

/**
 * Moves specific cards to hand without triggering draw events.
 * Use this for effects that "put cards into your hand" rather than "draw cards".
 * Works with deckSearch's selectedCardsImmediateEffect.
 */
export function moveSpecificCard<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IMoveSpecificCardProperties, TContext> = {}) {
    return new MoveSpecificCardSystem<TContext>(propertyFactory);
}

export function gainLore<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IGainLoreProperties<TContext>, TContext>) {
    return new GainLoreSystem<TContext>(propertyFactory);
}

// export function opponentPutIntoPlay(propertyFactory: PropsFactory<OpponentPutIntoPlayProperties> = {}) {
//     return new OpponentPutIntoPlayAction(propertyFactory, false);
// }
export function ready<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IReadySystemProperties, TContext> = {}) {
    return new ReadySystem<TContext>(propertyFactory);
}

/**
 * default changePlayers = false
 */
export function inkCard<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IInkCardProperties, TContext> = {}) {
    return new InkCardSystem<TContext>(propertyFactory);
}

export function putCardUnder<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IPutCardUnderProperties, TContext> = {}) {
    return new PutCardUnderSystem<TContext>(propertyFactory);
}

export function putSpecificCardsUnder<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IPutSpecificCardsUnderProperties, TContext> = {}) {
    return new PutSpecificCardsUnderSystem<TContext>(propertyFactory);
}

export function selectCard<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<ISelectCardProperties<TContext>, TContext>) {
    return new SelectCardSystem<TContext>(propertyFactory);
}

export function playerLastingEffect<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IPlayerLastingEffectProperties>) {
    return new PlayerLastingEffectSystem<TContext>(propertyFactory);
}

/**
 * Creates a player lasting effect that lasts until the start of the source player's next turn.
 * This is a common duration in Lorcana for effects like "opponents can't do X until the start of your next turn."
 */
export function playerLastingEffectUntilStartOfNextTurn<TContext extends AbilityContext = AbilityContext>(
    propertyFactory: PropsFactory<Omit<IPlayerLastingEffectProperties, 'duration'>>
) {
    const wrappedPropertyFactory: PropsFactory<IPlayerLastingEffectProperties> = (context: TContext) => {
        const properties = typeof propertyFactory === 'function' ? propertyFactory(context) : propertyFactory;
        return {
            ...properties,
            duration: Duration.UntilStartOfNextTurn
        };
    };

    return new PlayerLastingEffectSystem<TContext>(wrappedPropertyFactory);
}

/**
 * Creates a player lasting effect that lasts until the end of the target player's Regroup phase (their next turn).
 * Use for effects on an opponent that should apply during their next turn's ready step and then expire (e.g. "each opponent can't ready more than 1 character at the start of their next turn").
 * Expires on OnPhaseEnded(Ready) so the effect is active during the whole Regroup phase.
 */
export function playerLastingEffectUntilEndReadyPhaseOfTargetNextTurn<TContext extends AbilityContext = AbilityContext>(
    propertyFactory: PropsFactory<Omit<IPlayerLastingEffectProperties, 'duration' | 'until'>>
) {
    const wrappedPropertyFactory: PropsFactory<IPlayerLastingEffectProperties> = (context: TContext) => {
        const properties = typeof propertyFactory === 'function' ? propertyFactory(context) : propertyFactory;
        return {
            ...properties,
            duration: Duration.Custom,
            until: {
                onPhaseEnded: (event, effectContext) => event.phase === PhaseName.Ready && effectContext.game.actionPhaseActivePlayer === effectContext.ongoingEffect?.matchTarget
            }
        };
    };

    return new PlayerLastingEffectSystem<TContext>(wrappedPropertyFactory);
}

export function simultaneous<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<ISimultaneousSystemProperties<TContext> | GameSystem<TContext>[], TContext>) {
    const makeProps = (props: ISimultaneousSystemProperties<TContext> | GameSystem<TContext>[]) => (!Array.isArray(props) ? props : { gameSystems: props });
    return new SimultaneousSystem<TContext>(typeof propertyFactory !== 'function' ? makeProps(propertyFactory) : (context: TContext) => makeProps(propertyFactory(context)));
}

export function sequential<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<ISequentialSystemProperties<TContext> | GameSystem<TContext>[], TContext>) {
    const makeProps = (props: ISequentialSystemProperties<TContext> | GameSystem<TContext>[]) => (!Array.isArray(props) ? props : { gameSystems: props });
    return new SequentialSystem<TContext>(typeof propertyFactory !== 'function' ? makeProps(propertyFactory) : (context: TContext) => makeProps(propertyFactory(context)));
}

export function forThisTurnCardEffect<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<ICardRoundLastingEffectProperties, TContext>) {
    return new CardTurnLastingEffectSystem<TContext>(propertyFactory);
}

export function forThisAttackCardEffect<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<ICardAttackLastingEffectProperties, TContext>) {
    return new CardAttackLastingEffectSystem<TContext>(propertyFactory);
}

export function cardLastingEffect<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<ICardLastingEffectProperties, TContext>) {
    return new CardLastingEffectSystem<TContext>(propertyFactory);
}

/**
 * Creates a card lasting effect that lasts until the end of the current round.
 * This is useful for effects that should last through all phases of the current turn.
 */
export function cardLastingEffectUntilEndOfRound<TContext extends AbilityContext = AbilityContext>(
    propertyFactory: PropsFactory<Omit<ICardLastingEffectProperties, 'duration'>, TContext>
) {
    const wrappedPropertyFactory: PropsFactory<ICardLastingEffectProperties, TContext> = (context: TContext) => {
        const properties = typeof propertyFactory === 'function' ? propertyFactory(context) : propertyFactory;
        return {
            ...properties,
            duration: Duration.UntilEndOfRound
        };
    };

    return new CardLastingEffectSystem<TContext>(wrappedPropertyFactory);
}

/**
 * Creates a card lasting effect that lasts until the end of the target's owner's next turn.
 * This is specifically for effects like "can't ready at the start of their next turn" where the
 * restriction must be active during the Regroup phase, so it needs to last through the entire turn.
 * The effect expires at the end of the target owner's turn, after all phases including Regroup.
 */
export function cardLastingEffectUntilEndOfTargetNextTurn<TContext extends AbilityContext = AbilityContext>(
    propertyFactory: PropsFactory<Omit<ICardLastingEffectProperties, 'duration' | 'until'>, TContext>
) {
    const wrappedPropertyFactory: PropsFactory<ICardLastingEffectProperties, TContext> = (context: TContext) => {
        const properties = typeof propertyFactory === 'function' ? propertyFactory(context) : propertyFactory;

        // Use closure to track whether we've seen the target owner's turn begin
        let hasSeenTargetOwnerTurnBegin = false;

        return {
            ...properties,
            duration: Duration.Custom,
            until: {
                onBeginRound: (event, effectContext) => {
                    // Track when the target owner's turn begins
                    const target = effectContext.ongoingEffect.target;
                    if (!target) {
                        return false;
                    }
                    const targetOwner = Array.isArray(target) ? target[0]?.owner : target.owner;
                    if (effectContext.game.actionPhaseActivePlayer === targetOwner) {
                        hasSeenTargetOwnerTurnBegin = true;
                    }
                    return false;
                },
                onRoundEnded: (event, effectContext) => {
                    // Expire at the end of the target owner's turn (after Regroup phase)
                    const target = effectContext.ongoingEffect.target;
                    if (!target) {
                        return false;
                    }
                    const targetOwner = Array.isArray(target) ? target[0]?.owner : target.owner;
                    return hasSeenTargetOwnerTurnBegin && effectContext.game.actionPhaseActivePlayer === targetOwner;
                }
            }
        };
    };

    return new CardLastingEffectSystem<TContext>(wrappedPropertyFactory);
}

/**
 * Creates a card lasting effect that lasts until the start of the next turn.
 *
 * By default, this expires at the start of the affected card's owner's next turn (i.e. the ongoing effect's target owner).
 * This matches durations like "chosen character gains X until the start of their next turn."
 *
 * If you pass `targetPlayer`, the effect will instead expire at the start of that specific player's next turn.
 * This enables durations like "until the start of your next turn" even when the affected card belongs to your opponent.
 *
 * Note: This uses Duration.Custom to check the target owner rather than the source controller,
 * ensuring the effect expires based on whose turn it is for the affected card(s) (or the provided `targetPlayer`).
 */
export function cardLastingEffectUntilStartOfNextTurn<TContext extends AbilityContext = AbilityContext>(
    propertyFactory: PropsFactory<(Omit<ICardLastingEffectProperties, 'duration' | 'until'> & { targetPlayer?: Player }), TContext>
) {
    const wrappedPropertyFactory: PropsFactory<ICardLastingEffectProperties, TContext> = (context: TContext) => {
        const propertiesWithTargetPlayer = typeof propertyFactory === 'function' ? propertyFactory(context) : propertyFactory;
        const { targetPlayer: targetPlayerFromProps, ...properties } = propertiesWithTargetPlayer;
        const resolvedTargetPlayer = targetPlayerFromProps ?? null;

        return {
            ...properties,
            duration: Duration.Custom,
            until: {
                onBeginRound: (event, effectContext) => {
                    if (resolvedTargetPlayer) {
                        // Expire at the start of the chosen player's next turn.
                        // Since onBeginRound fires before the effect is created, the next time
                        // it fires for that player will be their "next turn".
                        return effectContext.game.actionPhaseActivePlayer === resolvedTargetPlayer;
                    }

                    // Get the target owner
                    const target = effectContext.ongoingEffect.target;
                    if (!target) {
                        return false;
                    }
                    const targetOwner = Array.isArray(target) ? target[0]?.owner : target.owner;

                    // Expire at the start of the target owner's next turn
                    // Since onBeginRound fires before the effect is created, the next time
                    // it fires for the target owner will be their "next turn"
                    return effectContext.game.actionPhaseActivePlayer === targetOwner;
                }
            }
        };
    };

    return new CardLastingEffectSystem<TContext>(wrappedPropertyFactory);
}

export function chooseModalEffects<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IPlayModalCardProperties, TContext>) {
    return new ChooseModalEffectsSystem<TContext>(propertyFactory);
}


export function exert<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IExertSystemProperties, TContext> = {}) {
    return new ExertSystem<TContext>(propertyFactory);
}

export function damage<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<Omit<IAbilityDamageProperties, 'type' | 'indirect'>, TContext>) {
    return new DamageSystem<TContext, IDamageProperties>(
        GameSystem.appendToPropertiesOrPropertyFactory<IAbilityDamageProperties, 'type'>(
            propertyFactory,
            { type: DamageType.Ability }
        ));
}

export function damageCounter<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IDamageCounterProperties, TContext>) {
    return new DamageCounterSystem<TContext, IDamageCounterProperties>(propertyFactory);
}

export function delayedCardEffect<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<Omit<IDelayedEffectProperties, 'delayedEffectType'>>) {
    return new DelayedEffectSystem<TContext>(
        GameSystem.appendToPropertiesOrPropertyFactory<IDelayedEffectProperties, 'delayedEffectType'>(
            propertyFactory,
            { delayedEffectType: DelayedEffectType.Card }
        ));
}

export function heal<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IHealProperties, TContext>) {
    return new HealSystem<TContext>(propertyFactory);
}

export function distributeHealingAmong<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IDistributeHealingSystemProperties, TContext>) {
    return new DistributeHealingSystem<TContext>(propertyFactory);
}

export function moveDamage<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IMoveDamageSystemProperties, TContext>) {
    return new MoveDamageSystem<TContext>(propertyFactory);
}

export function distributeInkAmong<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IDistributeInkSystemProperties, TContext>) {
    return new DistributeInkSystem<TContext>(propertyFactory);
}

export function noAction<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<INoActionSystemProperties, TContext> = {}) {
    return new NoActionSystem<TContext>(propertyFactory);
}

export function conditional<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IConditionalSystemProperties<TContext>, TContext>) {
    return new ConditionalSystem<TContext>(propertyFactory);
}

export function optional<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IOptionalSystemProperties<TContext>, TContext>) {
    return new OptionalSystem<TContext>(propertyFactory);
}

export function randomSelection<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IRandomSelectionSystemProperties<TContext>, TContext>) {
    return new RandomSelectionSystem<TContext>(propertyFactory);
}

export function moveCard<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IMoveCardProperties, TContext>) {
    return new MoveCardSystem<TContext>(propertyFactory);
}

export function moveToBottomOfDeck<TContext extends AbilityContext = AbilityContext>(propertyFactory: Omit<PropsFactory<IMoveCardProperties, TContext>, 'destination'> = {}) {
    return new MoveCardSystem<TContext>(
        GameSystem.appendToPropertiesOrPropertyFactory<IMoveCardProperties, 'destination'>(
            propertyFactory,
            { destination: DeckZoneDestination.DeckBottom }
        )
    );
}

/**
 * Returns a card to the player's hand from any arena, discard pile, or resources.
 */
export function returnToHand<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<Omit<IMoveCardProperties, 'destination' | 'shuffle' | 'shuffleMovedCards'>, TContext> = {}) {
    return new MoveCardSystem<TContext>(
        GameSystem.appendToPropertiesOrPropertyFactory<IMoveCardProperties, 'destination'>(
            propertyFactory,
            { destination: ZoneName.Hand }
        )
    );
}

export function defeat<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IDefeatCardProperties, TContext> = {}) {
    return new DefeatCardSystem<TContext>(propertyFactory);
}

export function discardFromDeck<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IDiscardFromDeckProperties, TContext> = {}) {
    return new DiscardFromDeckSystem<TContext>(propertyFactory);
}

export function discardSpecificCard<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IDiscardSpecificCardProperties, TContext> = {}) {
    return new DiscardSpecificCardSystem<TContext>(propertyFactory);
}

// //////////////
// // PLAYER
// //////////////
export function discardCardsFromOwnHand<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<Omit<IDiscardCardsFromHandProperties<TContext>, 'choosingPlayer'>, TContext>) {
    const wrappedPropertyFactory: PropsFactory<IDiscardCardsFromHandProperties<TContext>, TContext> = (context: TContext) => {
        const properties = typeof propertyFactory === 'function' ? propertyFactory(context) : propertyFactory;
        return {
            ...properties,
            choosingPlayer: RelativePlayer.Self
        };
    };

    return new DiscardCardsFromHandSystem<TContext>(wrappedPropertyFactory);
}


/**
 * Creates a new instance of a system that discards the entire hand of the target player(s).
 *
 * By default, this system will target the opponent of the player who initiated the ability.
 */
export function discardEntireHand<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IDiscardEntireHandSystemProperties, TContext> = {}) {
    return new DiscardEntireHandSystem<TContext>(propertyFactory);
}

/**
 * default cardsToSearch = -1 (whole deck)
 * default selectCardCount = 1 (number of cards to retrieve)
 * default targetMode = TargetMode.UpTo (retrieve 0 up to the selectCardCount)
 * default shuffle = false (set to true if deck should be shuffled after search)
 * default reveal = true (set to false if the cards chosen should not be revealed)
 * default placeOnBottomInRandomOrder = true (place unchosen cards on the bottom of the deck in random order)
 * default cardCondition = always true
 */
export function deckSearch<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<ISearchDeckProperties<TContext>, TContext>) {
    return new SearchDeckSystem<TContext>(propertyFactory);
}

export function playCardFromHand<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<Omit<IPlayCardProperties, 'playType' | 'optional'>, TContext>) {
    // TODO: implement playing with shift when playing a character with Shift keyword
    // TODO: implement a "nested" property in PlayCardSystem that controls whether triggered abilities triggered by playing the card resolve after that card play or after the whole ability
    // playType automatically defaults to PlayFromHand
    return new PlayCardSystem(propertyFactory);
}

export function playCardFromOutOfPlay<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<Omit<IPlayCardProperties, 'playType' | 'optional'>, TContext>) {
    return new PlayCardSystem<TContext>(
        GameSystem.appendToPropertiesOrPropertyFactory<IPlayCardProperties, 'playType'>(
            propertyFactory,
            { playType: PlayType.PlayFromOutOfPlay }
        )
    );
}

export function playCardWithShiftFromOutOfPlay<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<Omit<IPlayCardProperties, 'playType' | 'optional'>, TContext>) {
    return new PlayCardSystem<TContext>(
        GameSystem.appendToPropertiesOrPropertyFactory<IPlayCardProperties, 'playType'>(
            propertyFactory,
            { playType: PlayType.PlayFromOutOfPlayShift }
        )
    );
}

/**
 * Play a card from hand normally OR shift it (from hand or discard).
 * The engine presents all legal options for the target card and lets the player choose.
 * Equivalent to clicking the card in hand and seeing both "Play X" and "Shift X" buttons.
 */
export function playCardFromHandOrShift<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<Omit<IPlayCardProperties, 'playType' | 'optional'>, TContext>) {
    return new PlayCardSystem<TContext>(
        GameSystem.appendToPropertiesOrPropertyFactory<IPlayCardProperties, 'playType'>(
            propertyFactory,
            { playType: PlayType.PlayFromHandOrShift }
        )
    );
}

export function payInkCost<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IExertInkProperties, TContext>) {
    return new ExertInkSystem<TContext>(
        GameSystem.appendToPropertiesOrPropertyFactory<IExertInkProperties, 'isCost'>(
            propertyFactory,
            { isCost: true }
        )
    );
}

export function reveal<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<Omit<IRevealProperties, 'interactMode'>, TContext>) {
    return new RevealSystem<TContext>(
        GameSystem.appendToPropertiesOrPropertyFactory<IRevealProperties, 'interactMode'>(
            propertyFactory,
            { interactMode: ViewCardInteractMode.ViewOnly }
        )
    );
}

export function revealAndSelectCard<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<Omit<IViewAndSelectCardsProperties, 'interactMode'>, TContext>) {
    return new RevealSystem<TContext>(
        GameSystem.appendToPropertiesOrPropertyFactory<IViewAndSelectCardsProperties, 'interactMode'>(
            propertyFactory,
            { interactMode: ViewCardInteractMode.SelectCards }
        )
    );
}

export function lookAtAndChooseOption<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<Omit<IViewCardWithPerCardButtonsProperties, 'interactMode'>, TContext>) {
    return new LookAtSystem<TContext>(
        GameSystem.appendToPropertiesOrPropertyFactory<IViewCardWithPerCardButtonsProperties, 'interactMode'>(
            propertyFactory,
            { interactMode: ViewCardInteractMode.PerCardButtons }
        )
    );
}

export function lookAtAndSelectCard<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<Omit<IViewAndSelectCardsProperties, 'interactMode'>, TContext>) {
    return new LookAtSystem<TContext>(
        GameSystem.appendToPropertiesOrPropertyFactory<IViewAndSelectCardsProperties, 'interactMode'>(
            propertyFactory,
            { interactMode: ViewCardInteractMode.SelectCards }
        )
    );
}

export function lookAt<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<ILookAtProperties, TContext>) {
    return new LookAtSystem<TContext>(propertyFactory);
}

export function shuffleDeck<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IShuffleDeckProperties, TContext> = {}) {
    return new ShuffleDeckSystem<TContext>(propertyFactory);
}
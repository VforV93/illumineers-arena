import type { Card } from '../core/card/Card';
import type { StateWatcherRegistrar } from '../core/stateWatcher/StateWatcherRegistrar';
import { StateWatcherName } from '../core/Constants';
import { AttacksThisPhaseWatcher } from './AttacksThisPhaseWatchers';
import { CardsDrawnThisTurnWatcher } from './CardsDrawnThisTurnWatcher';
import { CardsLeftDiscardThisTurnWatcher } from './CardsLeftDiscardThisTurnWatcher';
import { CardsPlayedThisPhaseWatcher } from './CardsPlayedThisPhaseWatcher';
import { CardsPutUnderThisPhaseWatcher } from './CardsPutUnderThisPhaseWatcher';
import { CardsPutIntoDiscardThisTurnWatcher } from './CardsPutIntoDiscardThisTurnWatcher';
import { CharactersDefeatedThisPhaseWatcher } from './CharactersDefeatedThisPhaseWatcher';
import { CharactersHealedThisPhaseWatcher } from './CharactersHealedThisPhaseWatcher';
import { CardsInkedThisTurnWatcher } from './CardsInkedThisTurnWatcher';
import { DamageThisPhaseWatcher } from './DamageThisPhaseWatcher';

// The `_card` parameter is kept for backward compatibility with card implementations that call
// `AbilityHelper.stateWatchers.xxx(registrar, this)`. It is intentionally unused here because
// each watcher type is now a singleton per game — registerWatcher() returns the existing instance
// on subsequent calls, mirroring the forceteki design.
/* eslint-disable @typescript-eslint/no-unused-vars */
export = {
    attacksThisPhase: (registrar: StateWatcherRegistrar, _card: Card) =>
        registrar.registerWatcher(StateWatcherName.AttacksThisPhase, (r) => new AttacksThisPhaseWatcher(r)),

    cardsLeftDiscardThisTurn: (registrar: StateWatcherRegistrar, _card: Card) =>
        registrar.registerWatcher(StateWatcherName.CardsLeftDiscardThisTurn, (r) => new CardsLeftDiscardThisTurnWatcher(r)),

    cardsPutIntoDiscardThisTurn: (registrar: StateWatcherRegistrar, _card: Card) =>
        registrar.registerWatcher(StateWatcherName.CardsPutIntoDiscardThisTurn, (r) => new CardsPutIntoDiscardThisTurnWatcher(r)),

    cardsDrawnThisTurn: (registrar: StateWatcherRegistrar, _card: Card) =>
        registrar.registerWatcher(StateWatcherName.CardsDrawnThisTurn, (r) => new CardsDrawnThisTurnWatcher(r)),

    cardsPlayedThisPhase: (registrar: StateWatcherRegistrar, _card: Card) =>
        registrar.registerWatcher(StateWatcherName.CardsPlayedThisPhase, (r) => new CardsPlayedThisPhaseWatcher(r)),

    cardsPutUnderThisPhase: (registrar: StateWatcherRegistrar, _card: Card) =>
        registrar.registerWatcher(StateWatcherName.CardsPutUnderThisPhase, (r) => new CardsPutUnderThisPhaseWatcher(r)),

    charactersDefeatedThisPhase: (registrar: StateWatcherRegistrar, _card: Card) =>
        registrar.registerWatcher(StateWatcherName.CharactersBanishedThisPhase, (r) => new CharactersDefeatedThisPhaseWatcher(r)),

    charactersHealedThisPhase: (registrar: StateWatcherRegistrar, _card: Card) =>
        registrar.registerWatcher(StateWatcherName.CharactersHealedThisPhase, (r) => new CharactersHealedThisPhaseWatcher(r)),

    cardsInkedThisTurn: (registrar: StateWatcherRegistrar, _card: Card) =>
        registrar.registerWatcher(StateWatcherName.CardsInkedThisTurn, (r) => new CardsInkedThisTurnWatcher(r)),

    damageThisPhase: (registrar: StateWatcherRegistrar, _card: Card) =>
        registrar.registerWatcher(StateWatcherName.DamageThisPhase, (r) => new DamageThisPhaseWatcher(r)),
};
/* eslint-enable @typescript-eslint/no-unused-vars */

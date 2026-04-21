import type { Card } from '../core/card/Card';
import type { StateWatcherRegistrar } from '../core/stateWatcher/StateWatcherRegistrar';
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

export = {
    attacksThisPhase: (registrar: StateWatcherRegistrar, card: Card) => new AttacksThisPhaseWatcher(registrar, card),
    cardsLeftDiscardThisTurn: (registrar: StateWatcherRegistrar, card: Card) => new CardsLeftDiscardThisTurnWatcher(registrar, card),
    cardsPutIntoDiscardThisTurn: (registrar: StateWatcherRegistrar, card: Card) => new CardsPutIntoDiscardThisTurnWatcher(registrar, card),
    cardsDrawnThisTurn: (registrar: StateWatcherRegistrar, card: Card) => new CardsDrawnThisTurnWatcher(registrar, card),
    cardsPlayedThisPhase: (registrar: StateWatcherRegistrar, card: Card) => new CardsPlayedThisPhaseWatcher(registrar, card),
    cardsPutUnderThisPhase: (registrar: StateWatcherRegistrar, card: Card) => new CardsPutUnderThisPhaseWatcher(registrar, card),
    charactersDefeatedThisPhase: (registrar: StateWatcherRegistrar, card: Card) => new CharactersDefeatedThisPhaseWatcher(registrar, card),
    charactersHealedThisPhase: (registrar: StateWatcherRegistrar, card: Card) => new CharactersHealedThisPhaseWatcher(registrar, card),
    cardsInkedThisTurn: (registrar: StateWatcherRegistrar, card: Card) => new CardsInkedThisTurnWatcher(registrar, card),
    damageThisPhase: (registrar: StateWatcherRegistrar, card: Card) => new DamageThisPhaseWatcher(registrar, card),
};
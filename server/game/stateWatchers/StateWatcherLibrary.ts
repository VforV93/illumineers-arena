import type { Card } from '../core/card/Card';
import type { StateWatcherRegistrar } from '../core/stateWatcher/StateWatcherRegistrar';
import { CardsPlayedThisPhaseWatcher } from './CardsPlayedThisPhaseWatcher';
import { CardsPutUnderThisPhaseWatcher } from './CardsPutUnderThisPhaseWatcher';

export = {
    cardsPlayedThisPhase: (registrar: StateWatcherRegistrar, card: Card) => new CardsPlayedThisPhaseWatcher(registrar, card),
    cardsPutUnderThisPhase: (registrar: StateWatcherRegistrar, card: Card) => new CardsPutUnderThisPhaseWatcher(registrar, card),
};
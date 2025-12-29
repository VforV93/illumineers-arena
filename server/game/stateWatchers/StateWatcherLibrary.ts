import type { Card } from '../core/card/Card';
import { CardsPlayedThisPhaseWatcher } from './CardsPlayedThisPhaseWatcher';
import type { StateWatcherRegistrar } from '../core/stateWatcher/StateWatcherRegistrar';


export = {
    cardsPlayedThisPhase: (registrar: StateWatcherRegistrar, card: Card) => new CardsPlayedThisPhaseWatcher(registrar, card)
};
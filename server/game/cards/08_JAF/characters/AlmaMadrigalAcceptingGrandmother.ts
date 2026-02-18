import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { PlayType } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THE MIRACLE IS YOU Once during your turn, whenever one or more of your characters sings a song, you may ready those characters.
export default class AlmaMadrigalAcceptingGrandmother extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId() {
        return {
            id: '34_JAF',
            internalName: 'alma madrigal_accepting grandmother',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[THE MIRACLE IS YOU] Once during your turn, whenever one or more of your characters sings a song, you may ready those characters.',
            optional: true,
            limit: AbilityHelper.limit.perRound(1),
            when: {
                onCardPlayed: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card.controller === context.source.controller &&
                    event.card.isSong() &&
                    (event.playType === PlayType.PlayFromHandSing ||
                      event.playType === PlayType.PlayFromHandSingTogether),
            },
            immediateEffect: AbilityHelper.immediateEffects.ready((context) => ({ target: context.event.context.targets.cost }))
        });
    }
}


import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class ArielEtherealVoice extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '17_WHI',
            internalName: 'ariel_ethereal voice',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[COMMAND PERFORMANCE] Once during your turn, whenever you play a song, if there\'s a card under this character, you may draw a card.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCardPlayed: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card.controller === context.source.controller &&
                    event.card.isSong() &&
                    context.source.hasCardUnder()
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}

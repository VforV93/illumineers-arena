// rules_text: FACE THE PAST During your turn, whenever this character banishes another character in a challenge, you may draw a card.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class SimbaLostPrince extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '173_SSK',
            internalName: 'simba_lost prince',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[FACE THE PAST] During your turn, whenever this character banishes another character in a challenge, you may draw a card.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source &&
                    event.defeatSource.attack.targets[0]?.isCharacter()
            },
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}

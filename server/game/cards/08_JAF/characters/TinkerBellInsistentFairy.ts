import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class TinkerBellInsistentFairy extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '136_JAF',
            internalName: 'tinker bell_insistent fairy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[PAY ATTENTION] Whenever you play a character with 5 <STRENGTH> or more, you may exert them to gain 2 lore.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isCharacter() &&
                    event.card.owner === context.source.owner &&
                    event.card.getStrength() >= 5
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.exert((context) => ({ target: context.event.card })),
            ifYouDo: {
                title: 'Gain 2 lore',
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other })
            }
        });
    }
}

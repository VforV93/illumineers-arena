import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AlanADaleRockinRooster extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '20_SSK',
            internalName: 'alan-a-dale_rockin\' rooster'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[FAN FAVORITE] Whenever you play a song, gain 1 lore.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller && event.card.isSong()
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other })
        });
    }
}

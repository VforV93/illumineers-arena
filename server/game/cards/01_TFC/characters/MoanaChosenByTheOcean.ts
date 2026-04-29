import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THIS IS NOT WHO YOU ARE When you play this character, you may banish chosen character named Te Kā.
// flavor_text: You know who you are.

export default class MoanaChosenByTheOcean extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '117_TFC',
            internalName: 'moana_chosen by the ocean',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[THIS IS NOT WHO YOU ARE] When you play this character, you may banish chosen character named Te Kā.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.hasName('Te Kā'),
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}

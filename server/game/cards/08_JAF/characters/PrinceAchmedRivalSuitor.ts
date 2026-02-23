import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: UNWELCOME PROPOSAL When you play this character, you may exert chosen Princess character.
export default class PrinceAchmedRivalSuitor extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '184_JAF',
            internalName: 'prince achmed_rival suitor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[UNWELCOME PROPOSAL] When you play this character, you may exert chosen Princess character.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Princess),
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
        });
    }
}

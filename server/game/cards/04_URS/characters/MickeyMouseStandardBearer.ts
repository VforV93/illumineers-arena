import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: STAND STRONG When you play this character, chosen character gains Challenger +2 this turn. (They get +2 <STRENGTH> while challenging.)
export default class MickeyMouseStandardBearer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '188_URS',
            internalName: 'mickey mouse_standard bearer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[STAND STRONG] When you play this character, chosen character gains Challenger +2 this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
                }),
            },
        });
    }
}

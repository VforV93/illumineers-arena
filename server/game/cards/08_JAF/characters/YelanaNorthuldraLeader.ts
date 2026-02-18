import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WE ONLY TRUST NATURE When you play this character, chosen character gains Challenger +2 this turn.
export default class YelanaNorthuldraLeader extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '55_JAF',
            internalName: 'yelana_northuldra leader',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WE ONLY TRUST NATURE] When you play this character, chosen character gains Challenger +2 this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
                }),
            },
        });
    }
}


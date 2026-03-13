import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DellaDuckReturningMother extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '22_WHI',
            internalName: 'della duck_returning mother',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HERE TO HELP] When you play this character, you may ready chosen character with Boost. If you do, they can\'t quest or challenge for the rest of this turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.hasSomeKeyword(KeywordName.Boost),
                immediateEffect: AbilityHelper.immediateEffects.ready()
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'If you do, they can\'t quest or challenge for the rest of this turn.',
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    target: ifYouDoContext.target,
                    effect: [
                        AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                        AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack })
                    ]
                })
            })
        });
    }
}

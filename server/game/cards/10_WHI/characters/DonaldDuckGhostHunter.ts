import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DonaldDuckGhostHunter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '172_WHI',
            internalName: 'donald duck_ghost hunter',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[RAISE A RUCKUS] When you play this character, chosen Detective character gains Challenger +2 this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.hasSomeSubtype(Subtype.Detective),
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 })
                })
            }
        });
    }
}

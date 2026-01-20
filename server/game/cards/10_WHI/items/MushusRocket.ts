import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MushusRocket extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '134_WHI',
            internalName: 'mushu\'s rocket',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[I NEED FIREPOWER] When you play this item, chosen character gains Rush this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Rush })
                })
            }
        });

        registrar.addActionAbility({
            title: '[HITCH A RIDE] <INK_COST> 2, Banish this item — Chosen character gains Rush this turn.',
            cost: [AbilityHelper.costs.abilityActivationResourceCost(2), AbilityHelper.costs.defeatSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Rush })
                })
            }
        });
    }
}

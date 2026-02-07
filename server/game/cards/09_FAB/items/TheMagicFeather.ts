import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, Duration, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class TheMagicFeather extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '64_FAB',
            internalName: 'the magic feather',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[NOW YOU CAN FLY!] When you play this item, choose a character of yours. While this item is in play, that character gains Evasive.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffect((context) => ({
                    target: context.target,
                    duration: Duration.WhileSourceInPlay,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
                }))
            }
        });

        registrar.addActionAbility({
            title: '[GROUNDED] 3 <INK_COST> — Return this item to your hand.',
            cost: [AbilityHelper.costs.abilityActivationResourceCost(3)],
            immediateEffect: AbilityHelper.immediateEffects.returnToHand((context) => ({
                target: context.source
            }))
        });
    }
}

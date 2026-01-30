import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class WidowTweedKindlySoul extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '26_WSP',
            internalName: 'widow tweed_kindly soul'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[I\'VE GOT YOU] When you play this character, return a character card from your discard to your hand. If that character is named Tod, you may play him for free.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Play Tod for free?',
                thenCondition: () => ifYouDoContext.target?.title === 'Tod',
                immediateEffect: AbilityHelper.immediateEffects.optional({
                    title: 'Play Tod for free?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.playCardFromHand({
                        playAsType: CardType.Character,
                        adjustCost: {
                            costAdjustType: CostAdjustType.Free
                        },
                        target: ifYouDoContext.target
                    })
                })
            })
        });
    }
}

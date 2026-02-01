import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

export default class DukeWeaseltonSurlyCrook extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '182_WSP',
            internalName: 'duke weaselton_surly crook'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[APPREHENDED] When this character is banished, you may play a character with cost 2 or less for free.',
            targetResolver: {
                canChooseNoCards: true,
                zoneFilter: ZoneName.Hand,
                controller: RelativePlayer.Self,
                // cardTypeFilter: CardType.Character,  // TODO: this is omitted to force this to trigger and avoid givingthe opponent information
                // cardCondition: (card) => card.hasCost() && card.cost <= 2, // TODO: this is omitted to force this to trigger and avoid givingthe opponent information
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Play a character with cost 2 or less for free',
                // thenCondition: () => ifYouDoContext.target && ifYouDoContext.target.hasCost() && ifYouDoContext.target.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.conditional({
                    condition: () => ifYouDoContext.target && ifYouDoContext.target.isCharacter() && ifYouDoContext.target.hasCost() && ifYouDoContext.target.cost <= 2,
                    onTrue: AbilityHelper.immediateEffects.playCardFromHand({
                        playAsType: CardType.Character,
                        adjustCost: {
                            costAdjustType: CostAdjustType.Free
                        },
                        target: ifYouDoContext.target
                    }),
                    onFalse: AbilityHelper.immediateEffects.noAction()
                })
            })
        });
    }
}

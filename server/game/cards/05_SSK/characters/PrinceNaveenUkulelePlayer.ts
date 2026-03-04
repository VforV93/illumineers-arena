// rules_text: IT'S BEAUTIFUL, NO? When you play this character, you may play a song with cost 6 or less for free.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PrinceNaveenUkulelePlayer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '3_SSK',
            internalName: 'prince naveen_ukulele player',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[IT\'S BEAUTIFUL, NO?] When you play this character, you may play a song with cost 6 or less for free.',
            targetResolver: {
                canChooseNoCards: true,
                zoneFilter: ZoneName.Hand,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Song,
                cardCondition: (card) => card.hasCost() && card.cost <= 6,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                    playAsType: CardType.Song,
                    adjustCost: { costAdjustType: CostAdjustType.Free },
                })
            },
            // optional: true,
            // immediateEffect: AbilityHelper.immediateEffects.selectCard({
            //     controller: RelativePlayer.Self,
            //     zoneFilter: ZoneName.Hand,
            //     cardCondition: (card) => card.isSong() && card.hasCost() && card.cost <= 6,
            //     canChooseNoCards: true,
            //     immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
            // }),
            // ifYouDo: (ifYouDoContext) => ({
            //     title: 'Play song for free.',
            //     immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
            //         playAsType: CardType.Song,
            //         adjustCost: { costAdjustType: CostAdjustType.Free },
            //         target: ifYouDoContext.target,
            //     }),
            // }),
        });
    }
}

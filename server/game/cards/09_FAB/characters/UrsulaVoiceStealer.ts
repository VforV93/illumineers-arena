import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class UrsulaVoiceStealer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '44_FAB',
            internalName: 'ursula_voice stealer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SING FOR ME] Exert chosen opposing character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card.isCharacter() && !card.exerted,
                immediateEffect: AbilityHelper.immediateEffects.exert()
            },
            ifYouDo: (thenContext) => ({
                title: 'Play a song with cost equal to or less than the exerted character\'s cost for free.',
                optional: true,
                targetResolver: {
                    zoneFilter: ZoneName.Hand,
                    optional: true,
                    cardCondition: (card) => card.hasCost() && card.cost <= thenContext.target.cost,
                    cardTypeFilter: CardType.Song,
                    immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                        playAsType: CardType.Song,
                        adjustCost: {
                            costAdjustType: CostAdjustType.Free
                        }
                    })
                },
            })
        });
    }
}
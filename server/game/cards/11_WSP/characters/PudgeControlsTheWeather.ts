import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, WildcardZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import { modifyCost } from '../../../ongoingEffects/ModifyCost';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PudgeControlsTheWeather extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '3_WSP',
            internalName: 'pudge_controls the weather'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[GOOD FRIEND] If you have a character named Lilo in play, you can play this character for free.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Lilo', CardType.Character),
            sourceZoneFilter: WildcardZoneName.Any,
            targetController: RelativePlayer.Self,
            ongoingEffect: modifyCost({
                costAdjustType: CostAdjustType.Free,
                cardTypeFilter: this.printedType,
                match: (card, adjusterSource) => card === adjusterSource
            })
        });
    }
}

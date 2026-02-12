import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, StandardTriggeredAbilityType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class GoGoTomagoCuttingEdge extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '107_JAF',
            internalName: 'go go tomago_cutting edge',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ZERO RESISTANCE] When you play this character, if you used Shift to play her, you may put chosen character into their player\'s inkwell facedown and exerted.',
            when: {
                [StandardTriggeredAbilityType.WhenPlayedUsingShift]: true
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            }
        });
    }
}

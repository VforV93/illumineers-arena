import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MotherGothelConceitedManipulator extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '89_SSK',
            internalName: 'mother gothel_conceited manipulator',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[MOTHER KNOWS BEST] When you play this character, you may pay 3 to return chosen character to their player\'s hand.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.payInkCost((context) => ({
                target: context.player,
                amount: 3
            })),
            ifYouDo: {
                title: 'Return chosen character to their player\'s hand.',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand()
                }
            }
        });
    }
}
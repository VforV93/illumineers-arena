import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class MadameMedusaDeceivingPartner extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '47_JAF',
            internalName: 'madame medusa_deceiving partner',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DOUBLE-CROSS] When you play this character, you may deal 2 damage to another chosen character of yours to return chosen character with cost 2 or less to their player\'s hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
            },
            ifYouDo: {
                title: 'Return chosen character with cost 2 or less to their player\'s hand.',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    cardCondition: (card) => card.isCharacter() && card.hasCost() && card.cost <= 2,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand()
                }
            }
        });
    }
}

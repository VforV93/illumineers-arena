import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class RayaInfiltrationExpert extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '100_JAF',
            internalName: 'raya_infiltration expert',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[UNCONVENTIONAL TACTICS] Whenever this character quests, you may pay 2 to ready another chosen character.',
            optional: true,
            cost: AbilityHelper.costs.abilityActivationResourceCost(2),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.ready()
            }
        });
    }
}

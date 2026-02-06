import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ArielSonicWarrior extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '175_URS',
            internalName: 'ariel_sonic warrior'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[AMPLIFIED VOICE] Whenever you play a song, you may pay 2 to deal 3 damage to chosen character.',
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.card.controller === context.source.controller && event.card.isSong()
            },
            cost: AbilityHelper.costs.abilityActivationResourceCost(2),
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 3 })
            }
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your characters named Alma Madrigal.) \That's Enough\ Whenever you remove 1 or more damage from one of your characters, you may exert chosen opposing character.

export default class AlmaMadrigalKeeperOfTheFlame extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '58_WIL',
            internalName: 'alma madrigal_keeper of the flame',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[That\'s Enough] Whenever you remove 1 or more damage from one of your characters, you may exert chosen opposing character.',
            when: {
                [EventName.OnDamageHealed]: (event, context) =>
                    event.isRemoving &&
                    event.player === context.source.owner &&
                    event.card?.isCharacter() &&
                    event.card.owner === context.source.owner &&
                    event.damageHealed >= 1,
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
        });
    }
}

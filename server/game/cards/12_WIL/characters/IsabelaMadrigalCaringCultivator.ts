import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: <Shift> 4 {I} \Do No Wrong\ Whenever you remove damage from one of your characters, gain 1 lore for each 1 damage removed.

export default class IsabelaMadrigalCaringCultivator extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '224_WIL',
            internalName: 'isabela madrigal_caring cultivator',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Do No Wrong] Whenever you remove damage from one of your characters, gain 1 lore for each 1 damage removed.',
            when: {
                [EventName.OnDamageHealed]: (event, context) =>
                    event.isRemoving &&
                    event.player === context.source.owner &&
                    event.card?.isCharacter() &&
                    event.card.owner === context.source.owner &&
                    event.damageHealed >= 1,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: context.event.damageHealed,
                type: GainLoreType.Other,
            })),
        });
    }
}

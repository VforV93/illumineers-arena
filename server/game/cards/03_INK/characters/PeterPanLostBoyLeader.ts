import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I CAME TO LISTEN TO THE STORIES Once per turn, when this character moves to a location, gain lore equal to that location's.
// flavor_text: The Illumineers needed someone to find a missing spellbook, and Peter was the first to volunteer.

export default class PeterPanLostBoyLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '82_INK',
            internalName: 'peter pan_lost boy leader',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[I CAME TO LISTEN TO THE STORIES] Once per turn, when this character moves to a location, gain lore equal to that location\'s lore value.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                [EventName.OnCharacterMovesToLocation]: (event, context) =>
                    event.fromCharacter === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: context.event.toLocation?.getLore() ?? 0,
                type: GainLoreType.Other,
            })),
        });
    }
}

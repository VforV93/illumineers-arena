import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, GainLoreType, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: MINDLESS WANDERING Once per turn, when this character moves to a location, each opponent loses 1 lore.
// flavor_text: Considering the coconut.

export default class HeiheiAccidentalExplorer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '107_INK',
            internalName: 'heihei_accidental explorer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[MINDLESS WANDERING] Once per turn, when this character moves to a location, each opponent loses 1 <LORE>.',
            when: {
                [EventName.OnCardMoved]: (event, context) =>
                    event.card === context.source &&
                    event.toZone === ZoneName.Character &&
                    context.source.isInAnyLocation(),
            },
            limit: this.game.abilityLimit.perRound(1),
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                target: context.player.opponent,
                loreAmount: -1,
                type: GainLoreType.Other,
            })),
        });
    }
}

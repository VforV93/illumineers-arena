import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \Stormy Weather\ When you play this character, deal 1 damage to each of your other characters. \Silver Lining\ Once during your turn, whenever you remove 1 or more damage from one of your characters, draw a card.

export default class PepaMadrigalCalmBeforeTheStorm extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '56_WIL',
            internalName: 'pepa madrigal_calm before the storm',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Stormy Weather] When you play this character, deal 1 damage to each of your other characters.',
            immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                target: context.player.getPlayCharacters().filter((card) => card !== context.source),
                amount: 1,
            })),
        });

        registrar.addTriggeredAbility({
            title: '[Silver Lining] Once during your turn, whenever you remove 1 or more damage from one of your characters, draw a card.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                [EventName.OnDamageHealed]: (event, context) =>
                    event.isRemoving &&
                    event.player === context.source.owner &&
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card?.isCharacter() &&
                    event.card.owner === context.source.owner &&
                    event.damageHealed >= 1,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}

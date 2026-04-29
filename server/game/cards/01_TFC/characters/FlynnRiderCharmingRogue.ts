import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HERE COMES THE SMOLDER Whenever this character is challenged, the challenging player chooses and discards a card.
// flavor_text: I didn't want to have to do this, but you leave me no choice.. . .

export default class FlynnRiderCharmingRogue extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '74_TFC',
            internalName: 'flynn rider_charming rogue',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[HERE COMES THE SMOLDER] Whenever this character is challenged, the challenging player chooses and discards a card.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.getAllTargets()?.some((target) => target === context.source),
            },
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.event.attack.attacker.controller,
                amount: 1,
            })),
        });
    }
}

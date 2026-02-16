import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: AS READY AS I'LL EVER BE At the start of your turn, if this character is at a location, draw a card and gain 1 lore.
// flavor_text: Almost got it!

export default class VanellopeVonSchweetzGutsyGoGetter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '110_AZS',
            internalName: 'vanellope von schweetz_gutsy go-getter',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[AS READY AS I\'LL EVER BE] At the start of your turn, if this character is at a location, draw a card and gain 1 lore.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.source.isInAnyLocation(),
                onTrue: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.draw({ amount: 1 }),
                    AbilityHelper.immediateEffects.gainLore({
                        type: GainLoreType.Other,
                        loreAmount: 1
                    })
                ]),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}

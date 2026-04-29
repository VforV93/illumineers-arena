import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Beast.) IT'S BETTER THIS WAY At the start of your turn, if this character has no damage, draw a card. Otherwise, he gets +4 this turn.
// flavor_text: It must be my destiny—to remain a beast forever.

export default class BeastTragicHero extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '173_ROF',
            internalName: 'beast_tragic hero',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[IT\'S BETTER THIS WAY] At the start of your turn, if this character has no damage, draw a card. Otherwise, he gets +4 this turn.',
            when: {
                [EventName.OnSetPhase]: (event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.source.damage === 0,
                onTrue: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                onFalse: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    target: context.source,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 4, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                }),
            })),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Moana.) WELCOME TO MY BOAT Whenever this character quests while at a location, ready all other characters here. They can't quest for the rest of this turn.

export default class MoanaBornLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '116_INK',
            internalName: 'moana_born leader',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WELCOME TO MY BOAT] Whenever this character quests while at a location, ready all other characters here. They can\'t quest for the rest of this turn.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.source.isInAnyLocation(),
                onTrue: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.ready((ctx) => ({
                        target: ctx.source.parentLocation?.charactersIn?.filter(
                            (c) => c !== ctx.source
                        ) ?? [],
                    })),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((ctx) => ({
                        target: ctx.source.parentLocation?.charactersIn?.filter(
                            (c) => c !== ctx.source
                        ) ?? [],
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                    })),
                ]),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}

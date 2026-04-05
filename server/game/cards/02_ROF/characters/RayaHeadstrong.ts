import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: NOTE TO SELF, DON'T DIE During your turn, whenever this character banishes another character in a challenge, you may ready this character. She can't quest for the rest of this turn.
export default class RayaHeadstrong extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '122_ROF',
            internalName: 'raya_headstrong',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NOTE TO SELF, DON\'T DIE] During your turn, whenever this character banishes another character in a challenge, you may ready this character. She can\'t quest for the rest of this turn.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source &&
                    event.defeatSource.attack.targets[0]?.isCharacter(),
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.ready((context) => ({ target: context.source })),
                AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.source,
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                })),
            ]),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Rush (This character can challenge the turn they're played.) DADDY ISN'T HERE TO SAVE YOU During your turn, whenever this character banishes another character in a challenge, you may ready this character. He can't quest for the rest of this turn.

export default class ScarViciousCheater extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '125_ROF',
            internalName: 'scar_vicious cheater',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DADDY ISN\'T HERE TO SAVE YOU] During your turn, whenever this character banishes another character in a challenge, you may ready this character. He can\'t quest for the rest of this turn.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    context.source.controller === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    event.defeatSource?.type === DefeatSourceType.Attack &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.ready((context) => ({ target: context.source })),
                AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.source,
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                })),
            ]),
        });
    }
}

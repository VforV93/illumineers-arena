import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, KeywordName, WildcardRelativePlayer } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: NEMESIS During your turn, whenever this character banishes another character in a challenge, ready this character. He can't quest for the rest of this turn. MAN-TO-MAN Characters named Peter Pan lose Evasive and can't gain Evasive.

export default class CaptainHookMasterSwordsman extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '105_INK',
            internalName: 'captain hook_master swordsman',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NEMESIS] During your turn, whenever this character banishes another character in a challenge, ready this character. He can\'t quest for the rest of this turn.',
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

        registrar.addConstantAbility({
            title: '[MAN-TO-MAN] Characters named Peter Pan lose Evasive and can\'t gain Evasive.',
            matchTarget: (card) =>
                card.isCharacter() &&
                card.hasName('Peter Pan'),
            targetController: WildcardRelativePlayer.Any,
            ongoingEffect: AbilityHelper.ongoingEffects.loseKeyword(KeywordName.Evasive),
        });
    }
}

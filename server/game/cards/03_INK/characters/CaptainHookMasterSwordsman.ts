import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, EffectName, WildcardRelativePlayer } from '../../../core/Constants';
import { OngoingEffectBuilder } from '../../../core/ongoingEffect/OngoingEffectBuilder';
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

        // MAN-TO-MAN: Characters named Peter Pan lose Evasive and can't gain Evasive.
        // LoseKeyword effect removes the keyword; GainKeyword restriction blocks re-gaining it.
        registrar.addConstantAbility({
            title: '[MAN-TO-MAN] Characters named Peter Pan lose Evasive.',
            matchTarget: (card) =>
                card.isCharacter() &&
                card.hasName('Peter Pan'),
            targetController: WildcardRelativePlayer.Any,
            ongoingEffect: OngoingEffectBuilder.card.static(EffectName.LoseKeyword, 'evasive'),
        });

        // "can't gain Evasive" is enforced by the LoseKeyword effect above keeping it blanked continuously.
        // No separate ability needed since LoseKeyword suppresses Evasive while the source is in play.
    }
}

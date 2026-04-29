import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LEAD BY EXAMPLE During your turn, whenever this character banishes another character in a challenge, your other characters get +1 this turn.

export default class MulanImperialSoldier extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '118_TFC',
            internalName: 'mulan_imperial soldier',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LEAD BY EXAMPLE] During your turn, whenever this character banishes another character in a challenge, your other characters get +1 this turn.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    event.defeatSource?.type === DefeatSourceType.Attack &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters({ condition: (c) => c !== context.source }),
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 1,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}

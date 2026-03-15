import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) STAR POWER Whenever this character challenges another character, your other characters get +1 this turn.

export default class GoofyExtremeAthlete extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '139_ARI',
            internalName: 'goofy_extreme athlete',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[STAR POWER] Whenever this character challenges another character, your other characters get +1 <LORE> this turn.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    event.attack.getAllTargets()?.some((target) => target.isCharacter())
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters({
                    arena: ZoneName.Character,
                    condition: (card) => card !== context.source
                }),
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 0,
                    willpower: 0,
                    lore: 1,
                    moveCost: 0,
                    singerValue: 0
                })
            }))
        });
    }
}

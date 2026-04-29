import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SPREADING GOOD FORTUNE When you play this character, your other characters get +3 this turn.
// flavor_text: Everyone feels better just knowing he's around.

export default class CriKeeLuckyCricket extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '69_URS',
            internalName: 'cri-kee_lucky cricket',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SPREADING GOOD FORTUNE] When you play this character, your other characters get +3 this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters({ condition: (card) => card !== context.source }),
                effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 3, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
            })),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift: Discard an item card (You may discard an item card to play this on top of one of your characters named Olaf.) CARROTS ALL AROUND! Whenever he quests, each of your other characters gets +strength equal to this character's strength this turn.
// Shift alternate cost is handled via the card JSON keywords/shift data.

export default class OlafCarrotEnthusiast extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '149_URS',
            internalName: 'olaf_carrot enthusiast',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[CARROTS ALL AROUND!] Whenever he quests, each of your other characters gets +<STRENGTH> equal to this character\'s <STRENGTH> this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source.controller.getPlayCharacters({
                    condition: (c) => c !== context.source,
                }),
                effect: AbilityHelper.ongoingEffects.modifyStats(() => ({
                    strength: context.source.getStrength(),
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                })),
            })),
        });
    }
}

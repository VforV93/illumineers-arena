import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 6 (You may pay 6 to play this on top of one of your characters named Triton.) IMPOSING PRESENCE Opposing characters get -1 for each location you have in play.

export default class TritonChampionOfAtlantica extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '158_URS',
            internalName: 'triton_champion of atlantica',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[IMPOSING PRESENCE] Opposing characters get -1 for each location you have in play.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller.opponent,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => {
                const locationCount = context.source.controller.getPlayLocations().length;
                return {
                    strength: -locationCount,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                };
            }),
        });
    }
}

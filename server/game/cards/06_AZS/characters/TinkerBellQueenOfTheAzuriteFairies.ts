import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TinkerBellQueenOfTheAzuriteFairies extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '48_AZS',
            internalName: 'tinker bell_queen of the azurite fairies',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[SHINING EXAMPLE] Whenever this character quests, your other Fairy characters get +1 <LORE> this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters({
                    condition: (card) => card !== context.source && card.hasSomeSubtype(Subtype.Fairy),
                }),
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 0,
                    willpower: 0,
                    lore: 1,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}

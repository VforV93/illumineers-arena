import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CopperChampionOfTheForest extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '84_WSP',
            internalName: 'copper_champion of the forest'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[MORE TO EXPLORE] Whenever this character quests, your characters with Evasive get +1 <LORE> this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source.owner.getPlayCharacters({
                    condition: (card) => card.hasSomeKeyword(KeywordName.Evasive)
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

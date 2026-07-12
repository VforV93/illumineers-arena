import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your characters named Russell.) \Base Camp\ Your characters at locations get +1 {S}. \Good Leadership\ Whenever one of your characters with 4 {S} or more quests, gain 1 lore.

export default class RussellSeniorWildernessExplorer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '79_ATV',
            internalName: 'russell_senior wilderness explorer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Base Camp] Your characters at locations get +1 <STRENGTH>.',
            matchTarget: (card, context) => card.isCharacter() && card.controller === context.source.controller && card.isInAnyLocation(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });

        registrar.addTriggeredAbility({
            title: '[Good Leadership] Whenever one of your characters with 4 <STRENGTH> or more quests, gain 1 lore.',
            when: {
                onQuest: (event, context) => event.card?.isCharacter() && event.card.controller === context.source.controller && event.card.getStrength() >= 4,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
        });
    }
}

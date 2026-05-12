import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JohnSilverGreedyTreasureSeeker extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '176_INK',
            internalName: 'john silver_greedy treasure seeker',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[CHART YOUR OWN COURSE]',
            text: 'For each location you have in play, this character gains Resist +1 and gets +1 <LORE>.'
        });

        registrar.addConstantAbility({
            title: '[CHART YOUR OWN COURSE] For each location you have in play, this character gains Resist +1 and gets +1 <LORE>.',
            hideFromPanel: true,
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.getPlayLocations().length > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => {
                return {
                    strength: 0,
                    willpower: 0,
                    lore: context.source.controller.getPlayLocations().length,
                    moveCost: 0,
                    singerValue: 0,
                };
            }),
        });

        registrar.addConstantAbility({
            title: '[CHART YOUR OWN COURSE] For each location you have in play, this character gains Resist +1 and gets +1 <LORE>.',
            hideFromPanel: true,
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.getPlayLocations().length > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword((_target, context) => {
                return { keyword: KeywordName.Resist, amount: context.source.controller.getPlayLocations().length };
            }),
        });
    }
}

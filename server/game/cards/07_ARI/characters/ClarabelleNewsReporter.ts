import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Support (Whenever this character quests, you may add their to another chosen character's this turn.) BREAKING STORY Your other characters with Support get +1.

export default class ClarabelleNewsReporter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '153_ARI',
            internalName: 'clarabelle_news reporter',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[BREAKING STORY] Your other characters with Support get +1 <STRENGTH>.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card !== context.source &&
                card.isCharacter() &&
                card.hasSomeKeyword(KeywordName.Support),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}

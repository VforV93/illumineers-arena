import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Evasive> (Only characters with Evasive can challenge this character.) \After-Hours Project\ While all cards in your inkwell are exerted, this character gets +2 {L}.

export default class RandallBoggsEnviousCoworker extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '123_ATV',
            internalName: 'randall boggs_envious coworker',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[After-Hours Project] While all cards in your inkwell are exerted, this character gets +2 <LORE>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.inkwell.length > 0 && context.source.controller.inkwell.every((c) => c.exerted),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 2, moveCost: 0, singerValue: 0 }),
        });
    }
}

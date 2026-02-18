import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CONTENTIOUS ALLIANCE While you have a character named Hades in play, this character gains Challenger +2.
export default class MegaraPartOfThePlan extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '54_JAF',
            internalName: 'megara_part of the plan',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[CONTENTIOUS ALLIANCE] While you have a character named Hades in play, this character gains Challenger +2.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Hades', CardType.Character),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
        });
    }
}


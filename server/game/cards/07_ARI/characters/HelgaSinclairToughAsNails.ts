import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class HelgaSinclairToughAsNails extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '183_ARI',
            internalName: 'helga sinclair_tough as nails',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[QUICK REFLEXES] During your turn, this character gains Evasive.',
            condition: (context) => context.game.actionPhaseActivePlayer === context.source.owner,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
        });
    }
}

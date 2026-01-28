import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class YaoSnowWarrior extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '73_WSP',
            internalName: 'yao_snow warrior'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[OOH, I\'M SCARED] During opponents\' turns, this character gains Resist +2.',
            condition: (context) => context.source.owner.opponent === context.game.actionPhaseActivePlayer,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 })
        });
    }
}

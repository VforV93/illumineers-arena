import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RafikiShamanDuelist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '55_SSK',
            internalName: 'rafiki_shaman duelist',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SURPRISING SKILL] When you play this character, he gains Challenger +4 this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 4 })
            })
        });
    }
}
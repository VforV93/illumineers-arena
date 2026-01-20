import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

export default class RafikiShamanDuelist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '55_SSK',
            internalName: 'rafiki_shaman duelist',
        };
    }

    public override setupCardAbilities (registrar) {
        registrar.addWhenPlayedAbility({
            title: '[SURPRISING SKILL] When you play this character, he gains Challenger +4 this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 4 })
            })
        });
    }
}
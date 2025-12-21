import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { DamageCounterType } from '../../../core/Constants';


export default class MaliciousMeanAndScary extends SongCard {
    protected override getImplementationId () {
        return {
            id: '97_WHI',
            internalName: 'malicious, mean, and scary',
        };
    }

    public override setupCardAbilities () {
        this.setActionAbility({
            title: 'Put 1 damage counter on each opposing character.',
            immediateEffect: AbilityHelper.immediateEffects.damageCounter((context) => (
                { type: DamageCounterType.Add,
                    amount: 1,
                    target: context.player.opponent.filterCardsInPlay((card) => card.isCharacter()) }))
        });
    }
}
import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { KeywordName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Your characters gain Resist +2 until the start of your next turn. (Damage dealt to them is reduced by 2.)
export default class FourDozenEggs extends SongCard {
    protected override getImplementationId() {
        return {
            id: '163_ROF',
            internalName: 'four dozen eggs',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Your characters gain Resist +2 until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.player.getPlayCharacters(),
                targetPlayer: context.player,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
            })),
        });
    }
}

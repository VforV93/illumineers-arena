import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class StrikeAGoodMatch extends SongCard {
    protected override getImplementationId () {
        return {
            id: '96_INK',
            internalName: 'strike a good match',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Draw 2 cards, then choose and discard a card.',
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 }),
            then: (context) => ({
                title: 'Choose and discard a card.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand({ amount: 1, target: context.player })
            })
        });
    }
}
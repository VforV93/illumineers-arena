import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, WildcardZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class YoureWelcome extends SongCard {
    protected override getImplementationId() {
        return {
            id: '96_SSK',
            internalName: 'you\'re welcome',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Shuffle chosen character, item, or location into their player\'s deck. That player draws 2 cards.',
            targetResolver: {
                cardTypeFilter: [CardType.Character, CardType.Item, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({ shuffle: true }),
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'That player draws 2 cards',
                immediateEffect: AbilityHelper.immediateEffects.draw({
                    target: ifYouDoContext.target.owner,
                    amount: 2
                })
            })
        });
    }
}


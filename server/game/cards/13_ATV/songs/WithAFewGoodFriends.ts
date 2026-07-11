import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: <Sing Together> 6 (Any number of your or your teammates' characters with total cost 6 or more may {E} to sing this song for free.) Chosen player draws a card for each different ink type of characters you have in play.

export default class WithAFewGoodFriends extends SongCard {
    protected override getImplementationId () {
        return {
            id: '65_ATV',
            internalName: 'with a few good friends',
        };
    }

    public override setupCardAbilities (registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen player draws a card for each different ink type of characters you have in play.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: (context) => {
                    const inkTypes = new Set(context.player.getPlayCharacters().flatMap((c) => c.inkColors));
                    const amount = inkTypes.size;
                    return {
                        ['You draw']: AbilityHelper.immediateEffects.draw({ amount, target: context.player }),
                        ['Opponent draws']: AbilityHelper.immediateEffects.draw({ amount, target: context.player.opponent }),
                    };
                },
            }),
        });
    }
}

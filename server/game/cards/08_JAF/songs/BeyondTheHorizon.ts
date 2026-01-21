import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';


import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class BeyondTheHorizon extends SongCard {
    protected override getImplementationId () {
        return {
            id: '202_JAF',
            internalName: 'beyond the horizon',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Choose any number of players. They discard their hands and draw 3 cards each.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Only You']: AbilityHelper.immediateEffects.sequential((context) => ([
                        AbilityHelper.immediateEffects.discardEntireHand({ target: context.player }),
                        AbilityHelper.immediateEffects.draw({ target: context.player, amount: 3 })
                    ])),
                    ['Only Opponent']: AbilityHelper.immediateEffects.sequential((context) => ([
                        AbilityHelper.immediateEffects.discardEntireHand({ target: context.player.opponent }),
                        AbilityHelper.immediateEffects.draw({ target: context.player.opponent, amount: 3 })
                    ])),
                    ['Both']: AbilityHelper.immediateEffects.sequential((context) => ([
                        AbilityHelper.immediateEffects.discardEntireHand({ target: context.player }),
                        AbilityHelper.immediateEffects.draw({ target: context.player, amount: 3 }),
                        AbilityHelper.immediateEffects.discardEntireHand({ target: context.player.opponent }),
                        AbilityHelper.immediateEffects.draw({ target: context.player.opponent, amount: 3 })
                    ])),
                })
            })
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import type { AbilityContext } from '../../../core/ability/AbilityContext';
import { SongCard } from '../../../core/card/SongCard';

export default class SecondStarToTheRigth extends SongCard {
    protected override getImplementationId () {
        return {
            id: '61_URS',
            internalName: 'second star to the right',
        };
    }

    public override setupCardAbilities (registrar) {
        registrar.setActionAbility({
            title: 'Chosen player draws 5 cards.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: (context: AbilityContext) => ({
                    ['You Draw']: AbilityHelper.immediateEffects.draw({ amount: 5, target: context.player }),
                    ['Opponent Draw']: AbilityHelper.immediateEffects.draw({ amount: 5, target: context.player.opponent })
                })
            })
        });
    }
}
import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class PerilousMazeWateryLabyrinth extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '101_AZS',
            internalName: 'perilous maze_watery labyrinth',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[LOST IN THE WAVES] Whenever a character is challenged while here, each opponent chooses and discards a card.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.targets?.some((target) =>
                        target.isCharacter() && context.source.charactersIn.includes(target)
                    ),
            },
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                amount: 1,
                target: context.player.opponent,
            })),
        });
    }
}

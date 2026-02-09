import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class DuckburgFunsoSFunzone extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '34_WHI',
            internalName: 'duckburg_funso\'s funzone',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[WHERE FUN IS IN THE ZONE] Whenever a character quests while here, you pay 2 less for the next character you play this turn.',
            when: {
                onQuest: (event, context) =>
                    event.card?.isCharacter() &&
                    event.card.isInLocation(context.source) &&
                    context.source.owner === context.player
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'pay 2 less for the next character played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Character,
                    limit: AbilityLimit.perRound(1),
                    amount: 2
                })
            })
        });
    }
}

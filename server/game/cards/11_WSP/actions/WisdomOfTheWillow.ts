import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { Duration, EffectName, EventName, RelativePlayer } from '../../../core/Constants';
import { OngoingEffectBuilder } from '../../../core/ongoingEffect/OngoingEffectBuilder';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class WisdomOfTheWillow extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '31_WSP',
            internalName: 'wisdom of the willow'
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'For the rest of this turn, whenever one of your characters quests, you may draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.playerLastingEffect((context) => ({
                duration: Duration.UntilEndOfRound,
                target: context.player,
                effect: OngoingEffectBuilder.player.static(EffectName.DelayedEffect, {
                    title: 'Wisdom of the Willow',
                    when: {
                        [EventName.OnQuest]: (event, effectContext) => event.player === effectContext.player
                    },
                    immediateEffect: AbilityHelper.immediateEffects.optional({
                        title: 'Wisdom of the Willow - draw a card?',
                        playerChoosingOptional: RelativePlayer.Self,
                        innerSystem: AbilityHelper.immediateEffects.draw()
                    }),
                    limit: this.game.abilityLimit.unlimited()
                })
            }))
        });
    }
}

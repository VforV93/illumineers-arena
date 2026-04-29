import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { RelativePlayer } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: REINCARNATION Whenever a character is banished while here, you may put that card into your inkwell facedown and exerted.
export default class MotunuiIslandParadise extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '170_INK',
            internalName: 'motunui_island paradise',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[REINCARNATION] Whenever a character is banished while here, you may put that card into your inkwell facedown and exerted.',
            when: {
                onCardBanished: (event, context) => {
                    const eventCard = event.card;
                    const wasInThisLocation = event.lastKnownInformation?.parentLocation === context.source;
                    return eventCard?.isCharacter() &&
                      context.source.controller === context.player &&
                      wasInThisLocation;
                },
            },
            immediateEffect: AbilityHelper.immediateEffects.optional((context) => ({
                title: 'Put the banished card into your inkwell?',
                playerChoosingOptional: RelativePlayer.Self,
                target: context.source.controller,
                innerSystem: AbilityHelper.immediateEffects.inkCard(() => ({
                    target: context.event.card,
                })),
            })),
        });
    }
}

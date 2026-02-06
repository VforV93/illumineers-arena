import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { GainLoreType, KeywordName } from '../../../core/Constants';

export default class SleepyHollowTheBridge extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '136_WHI',
            internalName: 'sleepy hollow_the bridge',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[HEAD FOR THE BRIDGE!] Whenever a character quests while here, you may banish this location to gain 2 lore and give them Evasive until the start of your next turn.',
            when: {
                onQuest: (event, context) =>
                    event.card?.isCharacter() &&
                    event.card.isInLocation(context.source) &&
                    context.source.owner === context.player
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.defeat(),
            then: (context) => ({
                title: 'Gain 2 lore and give them Evasive until the start of your next turn',
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.gainLore({
                        loreAmount: 2,
                        type: GainLoreType.Other
                    }),
                    AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                        target: context.event.card,
                        targetPlayer: context.source.owner,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
                    })
                ])
            })
        });
    }
}

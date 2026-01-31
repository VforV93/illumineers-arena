import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { EventName, GainLoreType } from '../../../core/Constants';

export default class ScroogeMcDuckEbenezerScrooge extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '124_WSP',
            internalName: 'scrooge mcduck_ebenezer scrooge'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[PAYMENT DUE] Whenever this character quests, each opponent loses 1 lore. Draw a card for each 1 lore lost this way.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                type: GainLoreType.Other,
                loreAmount: -1,
                target: context.player.opponent
            })),
            ifYouDo: (thenContext) => {
                const gainLoreEvent = thenContext.events.find((e) => e.name === EventName.OnGainLore);
                const loreActuallyLost = gainLoreEvent?.actualLoreChange != null && gainLoreEvent.actualLoreChange < 0
                    ? Math.abs(gainLoreEvent.actualLoreChange)
                    : 0;
                return {
                    title: 'Draw a card for each 1 lore lost this way.',
                    thenCondition: () => loreActuallyLost > 0,
                    immediateEffect: AbilityHelper.immediateEffects.draw({ amount: loreActuallyLost })
                };
            }
        });

        registrar.addTriggeredAbility({
            title: '[FORECLOSURE] At the end of your turn, if an opponent has 0 lore, you gain 1 lore.',
            when: {
                onRoundEnded: (_event, context) => {
                    return context.game.actionPhaseActivePlayer === context.source.owner;
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.lore === 0,
                onTrue: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 1 }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}

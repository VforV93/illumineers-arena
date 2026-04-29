import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityType, GainLoreType } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Whenever one of your characters quests this turn, each opponent loses 1 lore.
// flavor_text: Wonder how much ol' Prince John spent on all those fancy locks. —Little John

export default class StealFromTheRich extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '97_TFC',
            internalName: 'steal from the rich',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Whenever one of your characters quests this turn, each opponent loses 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters(),
                effect: AbilityHelper.ongoingEffects.gainAbility({
                    title: 'Whenever this character quests this turn, each opponent loses 1 lore.',
                    type: AbilityType.Triggered,
                    when: {
                        onQuest: (event, abilityContext) =>
                            event.card === abilityContext.source,
                    },
                    immediateEffect: AbilityHelper.immediateEffects.gainLore((ctx) => ({
                        loreAmount: -1,
                        type: GainLoreType.Other,
                        target: ctx.player.opponent,
                    })),
                }),
            })),
        });
    }
}

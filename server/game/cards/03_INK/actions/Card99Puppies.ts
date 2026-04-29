import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityType, GainLoreType } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Whenever one of your characters quests this turn, gain 1 lore.
// flavor_text: Two, four, six, and three is nine, plus two is 11... —Roger

export default class Card99Puppies extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '24_INK',
            internalName: '99 puppies',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Whenever one of your characters quests this turn, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters(),
                effect: AbilityHelper.ongoingEffects.gainAbility({
                    title: 'Whenever this character quests this turn, you gain 1 lore.',
                    type: AbilityType.Triggered,
                    when: {
                        onQuest: (event, abilityContext) =>
                            event.card === abilityContext.source,
                    },
                    immediateEffect: AbilityHelper.immediateEffects.gainLore((ctx) => ({
                        loreAmount: 1,
                        type: GainLoreType.Other,
                        target: ctx.player,
                    })),
                }),
            })),
        });
    }
}

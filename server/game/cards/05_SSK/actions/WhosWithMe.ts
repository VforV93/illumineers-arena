// rules_text: Your characters get +2 this turn. Whenever one of your characters with Reckless challenges another character this turn, gain 2 lore.

import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityType, GainLoreType, KeywordName } from '../../../core/Constants';

export default class WhosWithMe extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '131_SSK',
            internalName: 'who\'s with me?',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Your characters get +2 <STRENGTH> this turn. Whenever one of your characters with Reckless challenges another character this turn, gain 2 lore.',
            immediateEffect: AbilityHelper.immediateEffects.simultaneous((context) => [
                AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    target: context.player.getPlayCharacters(),
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: 2,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0,
                    })
                }),
                AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    target: context.player.getPlayCharacters(),
                    effect: AbilityHelper.ongoingEffects.gainAbility({
                        title: 'Whenever this character with Reckless challenges another character this turn, gain 2 lore.',
                        type: AbilityType.Triggered,
                        when: {
                            onAttackDeclared: (event, abilityContext) =>
                                event.attack.attacker === abilityContext.source &&
                                abilityContext.source.hasSomeKeyword(KeywordName.Reckless)
                        },
                        immediateEffect: AbilityHelper.immediateEffects.gainLore({
                            loreAmount: 2,
                            type: GainLoreType.Other
                        })
                    })
                })
            ])
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { Duration, EffectName, EventName, GainLoreType, ZoneName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { OngoingEffectBuilder } from '../../../core/ongoingEffect/OngoingEffectBuilder';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Exert all opposing characters. Whenever one of your characters banishes another character in a challenge this turn, gain 2 lore.
export default class RestoringTheCrown extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '83_ARI',
            internalName: 'restoring the crown',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Exert all opposing characters. Whenever one of your characters banishes another character in a challenge this turn, gain 2 lore.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.exert((context) => ({
                    target: context.player.opponent.getPlayCharacters({ arena: ZoneName.Character }),
                })),
                AbilityHelper.immediateEffects.playerLastingEffect((context) => ({
                    duration: Duration.UntilEndOfRound,
                    target: context.player,
                    effect: OngoingEffectBuilder.player.static(EffectName.DelayedEffect, {
                        title: 'Restoring the Crown',
                        when: {
                            [EventName.OnCardBanished]: (event, effectContext) =>
                                event.isDefeatedByAttacker &&
                                event.card?.isCharacter() &&
                                DefeatCardSystem.defeatSourceCard(event)?.controller === effectContext.player,
                        },
                        immediateEffect: AbilityHelper.immediateEffects.gainLore({
                            loreAmount: 2,
                            type: GainLoreType.Other,
                        }),
                        limit: this.game.abilityLimit.unlimited(),
                    }),
                })),
            ]),
        });
    }
}

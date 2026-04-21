import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityType, GainLoreType, Subtype } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Your characters get +1 {S} this turn. Your Hero characters gain "Whenever this character challenges another character, each opponent loses 1 lore and you gain 1 lore" this turn.
// flavor_text: "It's a whole family of Supers!" —Syndrome

export default class HeroWork extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '132_WIL',
            internalName: 'hero work',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Your characters get +1 <STRENGTH> this turn. Your Hero characters gain "Whenever this character challenges another character, each opponent loses 1 lore and you gain 1 lore" this turn.',
            immediateEffect: AbilityHelper.immediateEffects.simultaneous((context) => [
                AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    target: context.player.getPlayCharacters(),
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                }),
                AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    target: context.player.getPlayCharacters({ condition: (card) => card.hasSomeSubtype(Subtype.Hero) }),
                    effect: AbilityHelper.ongoingEffects.gainAbility({
                        title: 'Whenever this character challenges another character, each opponent loses 1 lore and you gain 1 lore.',
                        type: AbilityType.Triggered,
                        when: {
                            onAttackDeclared: (event, abilityContext) =>
                                event.attack.attacker === abilityContext.source,
                        },
                        immediateEffect: AbilityHelper.immediateEffects.simultaneous((ctx) => [
                            AbilityHelper.immediateEffects.gainLore({
                                loreAmount: -1,
                                type: GainLoreType.Other,
                                target: ctx.player.opponent,
                            }),
                            AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                        ]),
                    }),
                }),
            ]),
        });
    }
}

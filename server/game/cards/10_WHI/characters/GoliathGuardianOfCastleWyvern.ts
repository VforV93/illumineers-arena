import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityPermission, AbilityRestriction, GainLoreType, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: BE CAREFUL, ALL OF YOU Whenever one of your Gargoyle characters challenges another character, gain 1 lore. STONE BY DAY If you have 3 or more cards in your hand, this character can't ready.

export default class GoliathGuardianOfCastleWyvern extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '119_WHI',
            internalName: 'goliath_guardian of castle wyvern',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[BE CAREFUL, ALL OF YOU] Whenever one of your Gargoyle characters challenges another character, gain 1 lore.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker.owner === context.source.owner &&
                    event.attack.attacker.hasSomeSubtype(Subtype.Gargoyle) &&
                    event.attack.targets?.some((target) => target.isCharacter())
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other })
        });

        registrar.addConstantAbility({
            title: '[STONE BY DAY] If you have 3 or more cards in your hand, this character can\'t ready.',
            condition: (context) => context.source.owner.hand.length >= 3 && !context.source.owner.hasPermission(AbilityPermission.IgnoreStoneByDay),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.Ready
            })
        });
    }
}

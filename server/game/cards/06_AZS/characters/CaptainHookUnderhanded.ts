import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, RelativePlayer, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: INSPIRES DREAD While this character is exerted, opposing Pirate characters can't quest. UPPER HAND Whenever this character is challenged, draw a card.

export default class CaptainHookUnderhanded extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '71_AZS',
            internalName: 'captain hook_underhanded',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[INSPIRES DREAD] While this character is exerted, opposing Pirate characters can\'t quest.',
            condition: (context) => context.source.exerted === true,
            targetController: RelativePlayer.Opponent,
            matchTarget: (card, context) => card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate),
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.Quest
            })
        });

        registrar.addTriggeredAbility({
            title: '[UPPER HAND] Whenever this character is challenged, draw a card.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.targets?.some((target) => target === context.source)
            },
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityPermission, AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: FOREVER STRONG Your characters'<STRENGTH> can't be reduced below their printed value. STONE BY DAY If you have 3 or more cards in your hand, this character can't ready.
export default class ElisaMazaTransformedGargoyle extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '112_WSP',
            internalName: 'elisa maza_transformed gargoyle',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[FOREVER STRONG] Your characters\'<STRENGTH> can\'t be reduced below their printed value.',
            matchTarget: (card, context) => card.controller === context.source.controller && card.isCharacter(),
            ongoingEffect: AbilityHelper.ongoingEffects.strengthFloorAtPrinted()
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

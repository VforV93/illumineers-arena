import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: UNBIRTHDAY PRESENT Whenever a damaged character challenges another character, you may draw a card.
// flavor_text: Don't you care for tea?

export default class MadHatterUnrulyEccentric extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '94_ARI',
            internalName: 'mad hatter_unruly eccentric',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[UNBIRTHDAY PRESENT] Whenever a damaged character challenges another character, you may draw a card.',
            optional: true,
            when: {
                [EventName.OnAttackDeclared]: (event, _context) =>
                    event.attack.attacker?.isCharacter() && (event.attack.attacker.damage ?? 0) > 0 && event.attack.targets?.some((t) => t.isCharacter())
            },
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}

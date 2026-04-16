import AbilityHelper from '../../../AbilityHelper';
import type { AbilityContext } from '../../../core/ability/AbilityContext';
import type { Card } from '../../../core/card/Card';
import { LocationCard } from '../../../core/card/LocationCard';
import { GainLoreType, Subtype } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \You Are Clear to Enter\ Your Toy characters can move here for free.
//             \Heavily Guarded\ Whenever a character is challenged while here, each opponent loses 1 lore.

export default class PizzaPlanetSpaceport extends LocationCard {
    protected override getImplementationId () {
        return { id: '102_WIL', internalName: 'pizza planet_spaceport' };
    }

    public isMoveFreeForCharacter (_context: AbilityContext, character: Card): boolean {
        return character.isCharacter() &&
          character.controller === this.controller &&
          character.hasSomeSubtype(Subtype.Toy);
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[Heavily Guarded] Whenever a character is challenged while here, each opponent loses 1 <LORE>.',
            when: { onAttackDeclared: (event, context) => event.attack.targets?.some((target) => target.isCharacter() && context.source.charactersIn.includes(target)) },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({ target: context.player.opponent, loreAmount: -1, type: GainLoreType.Other })),
        });
    }
}

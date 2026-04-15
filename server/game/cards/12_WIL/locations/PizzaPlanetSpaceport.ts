import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { GainLoreType } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// TODO: \You Are Clear to Enter\ "Your Toy characters can move here for free." — needs engine support for location-based move cost reduction by subtype.
export default class PizzaPlanetSpaceport extends LocationCard {
    protected override getImplementationId () {
        return { id: '102_WIL', internalName: 'pizza planet_spaceport' };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[Heavily Guarded] Whenever a character is challenged while here, each opponent loses 1 lore.',
            when: { onAttackDeclared: (event, context) => event.attack.targets?.some((target) => target.isCharacter() && context.source.charactersIn.includes(target)) },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({ target: context.player.opponent, loreAmount: -1, type: GainLoreType.Other })),
        });
    }
}

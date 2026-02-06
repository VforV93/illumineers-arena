import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, RelativePlayer } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class IlluminaryTunnelsLinkedCaverns extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '202_WHI',
            internalName: 'illuminary tunnels_linked caverns',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[SUBTERRANEAN NETWORK] While you have a character here, this location gets +1 <LORE> for each other location you have in play.',
            condition: (context) => context.source.charactersIn.length > 0,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((card, context) => {
                const otherLocationsCount = context.source.owner
                    .getPlayLocations()
                    .filter((loc) => loc !== context.source).length;

                return {
                    strength: 0,
                    willpower: 0,
                    lore: otherLocationsCount,
                    moveCost: 0,
                    singerValue: 0,
                };
            }),
        });

        registrar.addConstantAbility({
            title: '[LOCUS] While you have a character here, you pay 1 less to play locations.',
            condition: (context) => context.source.charactersIn.length > 0,
            targetController: RelativePlayer.Self,
            ongoingEffect: AbilityHelper.ongoingEffects.decreaseCost({
                cardTypeFilter: CardType.Location,
                amount: 1,
            }),
        });
    }
}

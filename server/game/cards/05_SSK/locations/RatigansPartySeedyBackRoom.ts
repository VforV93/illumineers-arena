// rules_text: MISFITS' REVELRY While you have a damaged character here, this location gets +2 <LORE>.

import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class RatigansPartySeedyBackRoom extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '136_SSK',
            internalName: 'ratigan\'s party_seedy back room',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[MISFITS\' REVELRY] While you have a damaged character here, this location gets +2 <LORE>.',
            condition: (context) =>
                context.source.owner.getPlayCharacters().some(
                    (card) => card.isInLocation(context.source) && card.damage > 0
                ),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 2,
                moveCost: 0,
                singerValue: 0,
            })
        });
    }
}

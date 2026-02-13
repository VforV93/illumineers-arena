import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { Subtype } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class KanineKrunchies extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '43_ARI',
            internalName: 'kanine krunchies',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[YOU CAN BE A CHAMPION, TOO] Your Puppy characters get +1 <WILLPOWER>.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card.isCharacter() &&
                card.hasSomeSubtype(Subtype.Puppy),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 1,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}

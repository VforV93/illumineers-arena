import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { KeywordName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: SEALED AWAY Your locations and characters at locations gain Resist +1. (Damage dealt to them is reduced by 1.)
// flavor_text: Only Scrooge knows about <this> vault. And he's going to keep it that way.

export default class VaultDoor extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '167_INK',
            internalName: 'vault door',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        this.addPrintedTextAbility({
            name: '[SEALED AWAY]',
            text: 'Your locations and characters at locations gain Resist +1.'
        });

        registrar.addConstantAbility({
            title: '[SEALED AWAY] Your locations gain Resist +1.',
            hideFromPanel: true,
            matchTarget: (card, context) =>
                card.isLocation() &&
                card.controller === context.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });

        registrar.addConstantAbility({
            title: '[SEALED AWAY] Your characters at locations gain Resist +1.',
            hideFromPanel: true,
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.isInAnyLocation(),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });
    }
}

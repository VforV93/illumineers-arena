import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { KeywordName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: ISOLATED Characters gain Resist +1 while here. (Damage dealt to them is reduced by 1.)
export default class MauisPlaceOfExileHiddenIsland extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '202_INK',
            internalName: 'maui\'s place of exile_hidden island',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[ISOLATED] Characters gain Resist +1 while here.',
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });
    }
}

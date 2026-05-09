import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { KeywordName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: SURROUNDED BY WATER Characters gain Ward and Evasive while here. (Opponents can't choose them except to challenge. Only characters with Evasive can challenge them.)
// flavor_text: A nation protected by fierce assassins and their even fiercer cats.

export default class FangRiverCity extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '101_INK',
            internalName: 'fang_river city',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        this.addPrintedTextAbility({
            name: '[SURROUNDED BY WATER]',
            text: 'Characters gain Ward and Evasive while here.'
        });

        registrar.addConstantAbility({
            title: '[SURROUNDED BY WATER] Characters gain Ward while here.',
            hideFromPanel: true,
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Ward),
        });

        registrar.addConstantAbility({
            title: '[SURROUNDED BY WATER] Characters gain Evasive while here.',
            hideFromPanel: true,
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });
    }
}

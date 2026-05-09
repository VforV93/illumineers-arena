import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { KeywordName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class CastleWyvernAboveTheClouds extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '204_WHI',
            internalName: 'castle wyvern_above the clouds',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        this.addPrintedTextAbility({
            name: '[PROTECT THIS CASTLE]',
            text: 'Characters gain Challenger +1 and Resist +1 while here.'
        });

        registrar.addConstantAbility({
            title:
                '[PROTECT THIS CASTLE] Characters gain Challenger +1 and Resist +1 while here.',
            hideFromPanel: true,
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 1 }),
        });

        registrar.addConstantAbility({
            title:
                '[PROTECT THIS CASTLE] Characters gain Challenger +1 and Resist +1 while here.',
            hideFromPanel: true,
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });
    }
}

// rules_text: SNACK TIME Opposing damaged characters gain Reckless. (They can't quest and must challenge if able.)

import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { KeywordName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TropicalRainforest extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '102_SSK',
            internalName: 'tropical rainforest',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[SNACK TIME] Opposing damaged characters gain Reckless.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller !== context.source.controller &&
                card.damage > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless })
        });
    }
}

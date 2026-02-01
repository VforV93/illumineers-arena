import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LaunchpadHideoutDefender extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '172_WSP',
            internalName: 'launchpad_hideout defender',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[STAND GUARD] Your locations gain Resist +1. (Damage dealt to them is reduced by 1.)',
            matchTarget: (card, context) => card.owner === context.source.owner && card.isLocation(),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });
    }
}

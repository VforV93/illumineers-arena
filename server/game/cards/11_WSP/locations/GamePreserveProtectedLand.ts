import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { KeywordName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class GamePreserveProtectedLand extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '102_WSP',
            internalName: 'game preserve_protected land',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[EASY TO MISS] While there\'s a character with Evasive here, this location gains Evasive.',
            matchTarget: (card, context) =>
                card === context.source &&
                context.source.charactersIn.some((character) => character.hasSomeKeyword(KeywordName.Evasive)),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive)
        });
    }
}


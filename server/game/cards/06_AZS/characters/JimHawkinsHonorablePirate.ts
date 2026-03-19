import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype, TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JimHawkinsHonorablePirate extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '25_AZS',
            internalName: 'jim hawkins_honorable pirate',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HIRE A CREW] When you play this character, look at the top 4 cards of your deck. You may reveal any number of Pirate character cards and put them into your hand. Put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.Unlimited,
                revealSelected: true,
                selectCount: 4,
                searchCount: 4,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
            }),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class EmilyQuackfasterLevelHeadedLibrarian extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '80_WHI',
            internalName: 'emily quackfaster_level-headed librarian',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[RECOMMENDED READING] When you play this character, you may put the top card of your deck facedown under one of your characters or locations with Boost.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Character, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.hasSomeKeyword(KeywordName.Boost),
                immediateEffect: AbilityHelper.immediateEffects.putCardUnder()
            }
        });
    }
}

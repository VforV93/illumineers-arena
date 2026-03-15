import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: MAD GRIN When you play this character, you may deal 2 damage to chosen damaged character.
// flavor_text: He's not your average cat, after all. Then again, what cat is? —Archazia

export default class CheshireCatPerplexingFeline extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '91_ARI',
            internalName: 'cheshire cat_perplexing feline',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[MAD GRIN] When you play this character, you may deal 2 damage to chosen damaged character.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && (card.damage ?? 0) > 0,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
            }
        });
    }
}

// rules_text: LISTEN WELL, ALL OF YOU When you play this character, for each of your characters named Maleficent in play, return a chosen opposing character, item, or location with cost 3 or less to their player's hand.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MaleficentFormidableQueen extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '35_SSK',
            internalName: 'maleficent_formidable queen',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[LISTEN WELL, ALL OF YOU] When you play this character, for each of your characters named Maleficent in play, return a chosen opposing character, item, or location with cost 3 or less to their player\'s hand.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard((context) => ({
                mode: TargetMode.UpTo,
                numCards: context.player.getPlayCharacters({ condition: (c) => c.title === 'Maleficent' }).length,
                cardTypeFilter: [CardType.Character, CardType.Item, CardType.Location],
                controller: RelativePlayer.Opponent,
                zoneFilter: WildcardZoneName.AnyPlay,
                cardCondition: (card) => card.hasCost() && card.cost <= 3,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            })),
        });
    }
}

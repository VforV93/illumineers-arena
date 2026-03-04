// rules_text: OUTPLACEMENT When you play this character, you may put chosen item or location into its player's inkwell facedown and exerted. BY INVITE ONLY 4 — Your other characters gain Resist +1 until the start of your next turn.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KuzcoSelfishEmperor extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '149_SSK',
            internalName: 'kuzco_selfish emperor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[OUTPLACEMENT] When you play this character, you may put chosen item or location into its player\'s inkwell facedown and exerted.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Item, CardType.Location],
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            }
        });

        registrar.addActionAbility({
            title: '[BY INVITE ONLY] 4 <INK_COST> — Your other characters gain Resist +1 until the start of your next turn.',
            cost: AbilityHelper.costs.abilityActivationResourceCost(4),
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.source.owner.getPlayCharacters({ condition: (c) => c.uuid !== context.source.uuid }),
                targetPlayer: context.source.owner,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 })
            }))
        });
    }
}

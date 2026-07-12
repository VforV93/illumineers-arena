import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Who Wants a Treat?\ Whenever you play an item, chosen character gets +1 {S} and gains <Resist> +1 this turn. (Damage dealt to them is reduced by 1.)
// flavor_text: “Now we will find the small mailman and The One Who Smells of Prunes.”

export default class AlphaPackLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '151_ATV',
            internalName: 'alpha_pack leader',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Who Wants a Treat?] Whenever you play an item, chosen character gets +1 <STRENGTH> and gains Resist +1 this turn.',
            when: {
                onCardPlayed: (event, context) => event.card.isItem() && event.player === context.source.controller,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                    }),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
                    }),
                ]),
            },
        });
    }
}

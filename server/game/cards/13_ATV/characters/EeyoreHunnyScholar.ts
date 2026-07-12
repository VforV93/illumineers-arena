import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Hunny Tactics\ Whenever this character quests, chosen Hunny character of yours gets +1 {L} and gains <Ward> until the start of your next turn. (Opponents can't choose them except to challenge.)
// flavor_text: "It's okay. Pile more things on. I'll be fine.”

export default class EeyoreHunnyScholar extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '164_ATV',
            internalName: 'eeyore_hunny scholar',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Hunny Tactics] Whenever this character quests, chosen Hunny character of yours gets +1 <LORE> and gains Ward until the start of your next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Hunny),
                immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                        effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
                    }),
                    AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                        effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Ward),
                    }),
                ]),
            },
        });
    }
}
